<?php
declare(strict_types=1);

namespace App\Controller;

/**
 * Listings Controller
 *
 * @property \App\Model\Table\ListingsTable $Listings
 */
class ListingsController extends AppController
{
    /**
     * Allow anyone to browse listing data.
     */
    public function beforeFilter(\Cake\Event\EventInterface $event): void
    {
        parent::beforeFilter($event);
        $this->Authentication->addUnauthenticatedActions(['index', 'view']);
    }

    /**
     * Index method
     *
     * @return \Cake\Http\Response|null|void Renders view
     */
    public function index()
    {
        $query = $this->Listings->find()
            ->contain(['Admins', 'ListingImages']);
        $listings = $this->paginate($query);
        $this->set(compact('listings'));
        $this->viewBuilder()->setOption('serialize', ['listings']);
    }

    public function ownerDashboard()
    {
        $user = $this->Authentication->getIdentity();
        if (!$user || ($user->role ?? null) !== 'owner') {
            return $this->response->withStatus(403);
        }

        $query = $this->Listings->find()
            ->where(['Listings.admin_id' => $user->id])
            ->contain(['ListingImages'])
            ->select([
                'id',
                'title',
                'price',
                'listing_type',
                'property_type',
                'neighborhood',
                'city',
                'status',
                'admin_id',
                'created',
                'modified',
            ]);

        $listings = $query->all();
        $ownerListings = [];

        foreach ($listings as $listing) {
            $ownerListings[] = [
                'id' => $listing->id,
                'title' => $listing->title,
                'price' => $listing->price,
                'listing_type' => $listing->listing_type,
                'property_type' => $listing->property_type,
                'neighborhood' => $listing->neighborhood,
                'city' => $listing->city,
                'status' => $listing->status,
                'admin_id' => $listing->admin_id,
                'vacant_units' => 1,
                'listing_images' => $listing->listing_images,
            ];
        }

        $this->set(['listings' => $ownerListings]);
        $this->viewBuilder()->setOption('serialize', ['listings']);
    }

    protected function saveUploadedImages($listing, array $uploadedFiles, ?int $primaryImageIndex = null): void
    {
        if (empty($uploadedFiles)) {
            return;
        }

        $uploadDir = WWW_ROOT . 'uploads' . DS . 'listings' . DS;
        if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
            return;
        }

        $hasPrimary = $this->Listings->ListingImages->exists([
            'listing_id' => $listing->id,
            'is_primary' => true,
        ]);
        if ($primaryImageIndex !== null && isset($uploadedFiles[$primaryImageIndex])) {
            $this->Listings->ListingImages->updateAll(
                ['is_primary' => false],
                ['listing_id' => $listing->id],
            );
            $hasPrimary = false;
        }
        $primaryAssigned = false;

        foreach ($uploadedFiles as $index => $uploadedFile) {
            if (!$uploadedFile || $uploadedFile->getError() !== UPLOAD_ERR_OK) {
                continue;
            }

            $filename = bin2hex(random_bytes(16)) . '_' . preg_replace('/[^A-Za-z0-9_.-]/', '_', $uploadedFile->getClientFilename());
            $target = $uploadDir . $filename;

            try {
                $uploadedFile->moveTo($target);
            } catch (\Throwable $e) {
                continue;
            }

            $imageEntity = $this->Listings->ListingImages->newEntity([
                'listing_id' => $listing->id,
                'image_path' => 'uploads/listings/' . $filename,
                'is_primary' => !$hasPrimary && !$primaryAssigned
                    && ($primaryImageIndex === null || $primaryImageIndex === $index),
            ]);

            $this->Listings->ListingImages->save($imageEntity);

            if (!$hasPrimary && !$primaryAssigned) {
                $primaryAssigned = true;
            }
        }
    }

    /**
     * View method
     *
     * @param string|null $id Listing id.
     * @return \Cake\Http\Response|null|void Renders view
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function view($id = null)
    {
        $listing = $this->Listings->get($id, contain: ['Admins', 'Favorites', 'ListingImages']);
        $this->set(compact('listing'));
        $this->viewBuilder()->setOption('serialize', ['listing']);
    }

    /**
     * Add method
     *
     * @return \Cake\Http\Response|null|void Redirects on successful add, renders view otherwise.
     */
    public function add()
    {
        $user = $this->Authentication->getIdentity();
        if (!$user || !in_array((string)($user->role ?? ''), ['admin', 'owner'], true)) {
            $this->response = $this->response->withStatus(403);
            $this->set(['message' => 'Only owners and administrators can add listings.']);
            $this->viewBuilder()->setOption('serialize', ['message']);

            return $this->response;
        }

        $listing = $this->Listings->newEmptyEntity();
        if ($this->request->is('post')) {
            $data = $this->request->getData();
            // An owner can only create listings attached to their own account.
            if ((string)$user->role === 'owner') {
                $data['admin_id'] = $user->id;
            }
            $uploadedFiles = $data['listing_images'] ?? [];
            $primaryImageIndex = isset($data['primary_image_index']) && $data['primary_image_index'] !== ''
                ? (int)$data['primary_image_index']
                : null;
            unset($data['listing_images']);
            unset($data['primary_image_index']);
            if (!is_array($uploadedFiles)) {
                $uploadedFiles = [$uploadedFiles];
            }

            $listing = $this->Listings->patchEntity($listing, $data);
            if ($this->Listings->save($listing)) {
                $this->saveUploadedImages($listing, $uploadedFiles, $primaryImageIndex);
                $this->set(['listing' => $listing, 'message' => 'Listing created successfully.']);
                $this->viewBuilder()->setOption('serialize', ['listing', 'message']);

                return $this->response->withStatus(201);
            }
            $this->response = $this->response->withStatus(422);
            $this->viewBuilder()->setOption('serialize', ['listing']);
        }
        $admins = $this->Listings->Admins->find('list', limit: 200)->all();
        $this->set(compact('listing', 'admins'));
    }

    /**
     * Edit method
     *
     * @param string|null $id Listing id.
     * @return \Cake\Http\Response|null|void Redirects on successful edit, renders view otherwise.
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function edit($id = null)
    {
        $listing = $this->Listings->get($id, contain: []);
        $user = $this->Authentication->getIdentity();
        if (!$this->canManageListing($user, $listing)) {
            return $this->forbiddenResponse('You can only edit your own listings.');
        }

        if ($this->request->is(['patch', 'post', 'put'])) {
            $data = $this->request->getData();
            if ((string)$user->role === 'owner') {
                $data['admin_id'] = $user->id;
            }
            $uploadedFiles = $data['listing_images'] ?? [];
            $primaryImageIndex = isset($data['primary_image_index']) && $data['primary_image_index'] !== ''
                ? (int)$data['primary_image_index']
                : null;
            unset($data['listing_images']);
            unset($data['primary_image_index']);
            if (!is_array($uploadedFiles)) {
                $uploadedFiles = [$uploadedFiles];
            }

            $listing = $this->Listings->patchEntity($listing, $data);
            if ($this->Listings->save($listing)) {
                $this->saveUploadedImages($listing, $uploadedFiles, $primaryImageIndex);
                $this->set(['listing' => $listing, 'message' => 'Listing updated successfully.']);
                $this->viewBuilder()->setOption('serialize', ['listing', 'message']);

                return $this->response;
            }
            $this->response = $this->response->withStatus(422);
        }

        $this->viewBuilder()->setOption('serialize', ['listing']);
        $admins = $this->Listings->Admins->find('list', limit: 200)->all();
        $this->set(compact('listing', 'admins'));
    }

    /**
     * Delete method
     *
     * @param string|null $id Listing id.
     * @return \Cake\Http\Response|null Redirects to index.
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function delete($id = null)
    {
        $this->request->allowMethod(['post', 'delete']);
        $listing = $this->Listings->get($id);
        $user = $this->Authentication->getIdentity();
        if (!$this->canManageListing($user, $listing)) {
            return $this->forbiddenResponse('You can only delete your own listings.');
        }

        if ($this->Listings->delete($listing)) {
           // $this->Flash->success(__('The listing has been deleted.'));
        } else {
            //$this->Flash->error(__('The listing could not be deleted. Please, try again.'));
        }

        return $this->redirect(['action' => 'index']);
    }

    private function canManageListing($user, $listing): bool
    {
        if (!$user) {
            return false;
        }

        if ((string)$user->role === 'admin') {
            return true;
        }

        return (string)$user->role === 'owner' && (int)$listing->admin_id === (int)$user->id;
    }

    private function forbiddenResponse(string $message)
    {
        $this->response = $this->response->withStatus(403);
        $this->set(['message' => $message]);
        $this->viewBuilder()->setOption('serialize', ['message']);

        return $this->response;
    }
}
