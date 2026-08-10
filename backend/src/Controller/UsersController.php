<?php
declare(strict_types=1);

namespace App\Controller;

use Authentication\PasswordHasher\DefaultPasswordHasher;

/**
 * Users Controller
 *
 * @property \App\Model\Table\UsersTable $Users
 */
class UsersController extends AppController
{

public function beforeFilter(\Cake\Event\EventInterface $event): void
{
    parent::beforeFilter($event);
    $this->Authentication->addUnauthenticatedActions(['login', 'signup']);
}


    public function login()
{
    $this->request->allowMethod(['post']);
    $result = $this->Authentication->getResult();

    if ($result->isValid()) {
        $user = $result->getData();

        $payload = [
            'id' => $user->id,
            'sub' => $user->id,
            'role' => $user->role,
            'exp' => time() + 60 * 60 * 24, // 24 hour expiry
        ];

        $token = \Firebase\JWT\JWT::encode($payload, env('JWT_SECRET', 'change_this_to_a_long_random_secret_key'), 'HS256');

        $this->set([
            'success' => true,
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
        $this->viewBuilder()->setOption('serialize', ['success', 'token', 'user']);
        return;
    }

    $this->response = $this->response->withStatus(401);
    $this->set([
        'success' => false,
        'message' => 'Invalid email or password',
    ]);
    $this->viewBuilder()->setOption('serialize', ['success', 'message']);
}

    /**
     * Register a new tenant account.
     */
public function signup()
    {
        $this->request->allowMethod(['post']);
        $data = $this->request->getData();
        $requestedRole = $data['role'] ?? 'tenant';

        if (in_array($requestedRole, ['admin', 'owner'], true)) {
            $identity = $this->Authentication->getIdentity();
            if (!$identity || (string)$identity->role !== 'admin') {
                $this->response = $this->response->withStatus(403);
                $this->set(['success' => false, 'message' => 'Only admins can create admin or owner accounts.']);
                $this->viewBuilder()->setOption('serialize', ['success', 'message']);

                return $this->response;
            }
        }

        $user = $this->Users->newEntity([
            'name' => $data['name'] ?? null,
            'email' => $data['email'] ?? null,
            'phone' => $data['phone'] ?? null,
            'password' => $data['password'] ?? null,
            'role' => in_array($requestedRole, ['admin', 'owner', 'tenant'], true) ? $requestedRole : 'tenant',
        ]);

        if (!$user->hasErrors()) {
            $user->password = (new DefaultPasswordHasher())->hash((string)$user->password);
        }

        if ($this->Users->save($user)) {
            $this->set(['success' => true, 'user' => $user]);
            $this->viewBuilder()->setOption('serialize', ['success', 'user']);

            return $this->response->withStatus(201);
        }

        $this->set(['message' => 'Unable to create account.', 'errors' => $user->getErrors()]);
        $this->viewBuilder()->setOption('serialize', ['message', 'errors']);

        return $this->response->withStatus(422);
    }

    /**
     * Index method
     *
     * @return \Cake\Http\Response|null|void Renders view
     */
    public function index()
    {
        $query = $this->Users->find();
        $users = $this->paginate($query);

        $this->set(compact('users'));
        $this->viewBuilder()->setOption('serialize', ['users']);
    }

    /**
     * List owner accounts for administrators.
     */
    public function owners()
    {
        $identity = $this->Authentication->getIdentity();
        if (!$identity || (string)$identity->role !== 'admin') {
            $this->response = $this->response->withStatus(403);
            $this->set(['message' => 'Only administrators can view owner accounts.']);
            $this->viewBuilder()->setOption('serialize', ['message']);

            return $this->response;
        }

        $owners = $this->Users->find()
            ->select(['id', 'name', 'email', 'phone', 'role', 'created'])
            ->where(['Users.role' => 'owner'])
            ->orderByAsc('Users.name')
            ->all();

        $this->set(compact('owners'));
        $this->viewBuilder()->setOption('serialize', ['owners']);
    }

    /**
     * View method
     *
     * @param string|null $id User id.
     * @return \Cake\Http\Response|null|void Renders view
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function view($id = null)
    {
        $user = $this->Users->get($id, contain: ['Favorites']);
        $this->set(compact('user'));
        $this->viewBuilder()->setOption('serialize', ['user']);
    }

    /**
     * Add method
     *
     * @return \Cake\Http\Response|null|void Redirects on successful add, renders view otherwise.
     */
    public function add()
    {
        $user = $this->Users->newEmptyEntity();
        if ($this->request->is('post')) {
            $user = $this->Users->patchEntity($user, $this->request->getData());
            if ($this->Users->save($user)) {
                $this->Flash->success(__('The user has been saved.'));

                return $this->redirect(['action' => 'index']);
            }
            $this->Flash->error(__('The user could not be saved. Please, try again.'));
        }
        $this->set(compact('user'));
    }

    /**
     * Edit method
     *
     * @param string|null $id User id.
     * @return \Cake\Http\Response|null|void Redirects on successful edit, renders view otherwise.
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function edit($id = null)
    {
        $user = $this->Users->get($id, contain: []);
        if ($this->request->is(['patch', 'post', 'put'])) {
            $user = $this->Users->patchEntity($user, $this->request->getData());
            if ($this->Users->save($user)) {
                $this->Flash->success(__('The user has been saved.'));

                return $this->redirect(['action' => 'index']);
            }
            $this->Flash->error(__('The user could not be saved. Please, try again.'));
        }
        $this->set(compact('user'));
    }

    /**
     * Delete method
     *
     * @param string|null $id User id.
     * @return \Cake\Http\Response|null Redirects to index.
     * @throws \Cake\Datasource\Exception\RecordNotFoundException When record not found.
     */
    public function delete($id = null)
    {
        $this->request->allowMethod(['post', 'delete']);
        $user = $this->Users->get($id);
        if ($this->Users->delete($user)) {
            $this->Flash->success(__('The user has been deleted.'));
        } else {
            $this->Flash->error(__('The user could not be deleted. Please, try again.'));
        }

        return $this->redirect(['action' => 'index']);
    }
    /**
     * Return or update the signed-in owner's public contact details.
     */
    public function profile()
    {
        $this->request->allowMethod(['get', 'patch', 'put']);
        $identity = $this->Authentication->getIdentity();
        if (!$identity || (string)$identity->role !== 'owner') {
            $this->response = $this->response->withStatus(403);
            $this->set(['message' => 'Only owners can manage an owner profile.']);
            $this->viewBuilder()->setOption('serialize', ['message']);

            return $this->response;
        }

        $user = $this->Users->get($identity->id);
        if ($this->request->is(['patch', 'put'])) {
            $data = $this->request->getData();
            $user = $this->Users->patchEntity($user, [
                'email' => $data['email'] ?? $user->email,
                'phone' => $data['phone'] ?? $user->phone,
            ]);

            if (!$this->Users->save($user)) {
                $this->response = $this->response->withStatus(422);
                $this->set(compact('user'));
                $this->viewBuilder()->setOption('serialize', ['user']);

                return $this->response;
            }

            $this->set(['user' => $user, 'message' => 'Contact details updated.']);
            $this->viewBuilder()->setOption('serialize', ['user', 'message']);

            return $this->response;
        }

        $this->set(compact('user'));
        $this->viewBuilder()->setOption('serialize', ['user']);
    }
}
