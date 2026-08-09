<?php
declare(strict_types=1);

namespace App\Controller;

use Cake\Http\Exception\ForbiddenException;

/**
 * Favorites Controller
 *
 * @property \App\Model\Table\FavoritesTable $Favorites
 */
class FavoritesController extends AppController
{
    /**
     * Index method
     *
     * @return \Cake\Http\Response|null|void Renders view
     */
    public function index()
    {
        $query = $this->Favorites->find()
            ->where(['Favorites.user_id' => $this->Authentication->getIdentifier()])
            ->contain(['Listings']);
        $favorites = $this->paginate($query);

        $this->set(compact('favorites'));
                 $this->viewBuilder()->setOption('serialize', ['favorites']);
    }

    /**
     * View method
     *
     * @param string|null $id Favorite id.
     * @return \Cake\Http\Response|null|void Renders view
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function view($id = null)
    {
        $favorite = $this->Favorites->get($id, contain: ['Users', 'Listings']);
        $this->set(compact('favorite'));
        $this->viewBuilder()->setOption('serialize', ['favorite']);
    }

    /**
     * Add method
     *
     * @return \Cake\Http\Response|null|void Redirects on successful add, renders view otherwise.
     */
    public function add()
    {
        $this->request->allowMethod(['post']);
        $favorite = $this->Favorites->newEntity([
            'user_id' => $this->Authentication->getIdentifier(),
            'listing_id' => $this->request->getData('listing_id'),
        ]);

        if ($this->Favorites->save($favorite)) {
            $this->set(compact('favorite'));
            $this->viewBuilder()->setOption('serialize', ['favorite']);

            return $this->response->withStatus(201);
        }

        $this->set(['message' => 'Unable to save favorite.', 'errors' => $favorite->getErrors()]);
        $this->viewBuilder()->setOption('serialize', ['message', 'errors']);

        return $this->response->withStatus(422);
    }

    /**
     * Edit method
     *
     * @param string|null $id Favorite id.
     * @return \Cake\Http\Response|null|void Redirects on successful edit, renders view otherwise.
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function edit($id = null)
    {
        $favorite = $this->Favorites->get($id, contain: []);
        if ($this->request->is(['patch', 'post', 'put'])) {
            $favorite = $this->Favorites->patchEntity($favorite, $this->request->getData());
            if ($this->Favorites->save($favorite)) {
                $this->Flash->success(__('The favorite has been saved.'));

                return $this->redirect(['action' => 'index']);
            }
            $this->Flash->error(__('The favorite could not be saved. Please, try again.'));
        }
        $users = $this->Favorites->Users->find('list', limit: 200)->all();
        $listings = $this->Favorites->Listings->find('list', limit: 200)->all();
        $this->set(compact('favorite', 'users', 'listings'));
    }

    /**
     * Delete method
     *
     * @param string|null $id Favorite id.
     * @return \Cake\Http\Response|null Redirects to index.
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function delete($id = null)
    {
        $this->request->allowMethod(['delete']);
        $favorite = $this->Favorites->get($id);
        if ((int)$favorite->user_id !== (int)$this->Authentication->getIdentifier()) {
            throw new ForbiddenException('You cannot remove another user\'s favorite.');
        }

        $this->Favorites->deleteOrFail($favorite);

        return $this->response->withStatus(204);
    }
}
