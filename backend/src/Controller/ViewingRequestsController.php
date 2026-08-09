<?php
declare(strict_types=1);

namespace App\Controller;

class ViewingRequestsController extends AppController
{
    public function index()
    {
        $user = $this->Authentication->getIdentity();
        if (!$user || !in_array((string)$user->role, ['tenant', 'owner'], true)) {
            return $this->forbiddenResponse('Only tenants and owners can view viewing requests.');
        }

        $query = $this->ViewingRequests->find()->contain(['Listings', 'Tenants']);
        if ((string)$user->role === 'tenant') {
            $query->where(['ViewingRequests.tenant_id' => $user->id]);
        } else {
            $query->innerJoinWith('Listings')
                ->where(['Listings.admin_id' => $user->id]);
        }

        $requests = $query->orderByDesc('ViewingRequests.created')->all();
        $this->set(compact('requests'));
        $this->viewBuilder()->setOption('serialize', ['requests']);
    }

    public function add()
    {
        $this->request->allowMethod(['post']);
        $user = $this->Authentication->getIdentity();
        if (!$user || (string)$user->role !== 'tenant') {
            return $this->forbiddenResponse('Only tenants can request a viewing.');
        }

        $data = $this->request->getData();
        $listing = $this->ViewingRequests->Listings->find()
            ->where(['Listings.id' => $data['listing_id'] ?? null, 'Listings.status' => 'available'])
            ->first();
        if (!$listing) {
            $this->response = $this->response->withStatus(422);
            $this->set(['message' => 'This listing is no longer available for viewings.']);
            $this->viewBuilder()->setOption('serialize', ['message']);

            return $this->response;
        }

        $request = $this->ViewingRequests->newEntity([
            'listing_id' => $listing->id,
            'tenant_id' => $user->id,
            'preferred_at' => $data['preferred_at'] ?? null,
            'message' => $data['message'] ?? null,
            'status' => 'pending',
        ]);

        if (!$this->ViewingRequests->save($request)) {
            $this->response = $this->response->withStatus(422);
            $this->set(['request' => $request]);
            $this->viewBuilder()->setOption('serialize', ['request']);

            return $this->response;
        }

        $this->set(['request' => $request, 'message' => 'Viewing request sent to the owner.']);
        $this->viewBuilder()->setOption('serialize', ['request', 'message']);

        return $this->response->withStatus(201);
    }

    public function edit($id = null)
    {
        $this->request->allowMethod(['patch', 'put']);
        $user = $this->Authentication->getIdentity();
        $request = $this->ViewingRequests->get($id, contain: ['Listings']);
        if (!$user || (string)$user->role !== 'owner' || (int)$request->listing->admin_id !== (int)$user->id) {
            return $this->forbiddenResponse('You can only update requests for your own listings.');
        }

        $status = $this->request->getData('status');
        if (!in_array($status, ['approved', 'declined', 'rescheduled'], true)) {
            $this->response = $this->response->withStatus(422);
            $this->set(['message' => 'Choose an approved, declined, or rescheduled status.']);
            $this->viewBuilder()->setOption('serialize', ['message']);

            return $this->response;
        }

        $request = $this->ViewingRequests->patchEntity($request, ['status' => $status], ['fields' => ['status']]);
        if (!$this->ViewingRequests->save($request)) {
            $this->response = $this->response->withStatus(422);
            $this->set(compact('request'));
            $this->viewBuilder()->setOption('serialize', ['request']);

            return $this->response;
        }

        $this->set(['request' => $request, 'message' => 'Viewing request updated.']);
        $this->viewBuilder()->setOption('serialize', ['request', 'message']);
    }

    private function forbiddenResponse(string $message)
    {
        $this->response = $this->response->withStatus(403);
        $this->set(compact('message'));
        $this->viewBuilder()->setOption('serialize', ['message']);

        return $this->response;
    }
}
