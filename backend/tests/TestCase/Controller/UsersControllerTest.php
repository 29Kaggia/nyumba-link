<?php
declare(strict_types=1);

namespace App\Test\TestCase\Controller;

use App\Controller\UsersController;
use Cake\TestSuite\IntegrationTestTrait;
use Cake\TestSuite\TestCase;

/**
 * App\Controller\UsersController Test Case
 *
 * @link \App\Controller\UsersController
 */
class UsersControllerTest extends TestCase
{
    use IntegrationTestTrait;

    /**
     * Fixtures
     *
     * @var array<string>
     */
    protected array $fixtures = [
        'app.Users',
        'app.Listings',
        'app.Favorites',
    ];

    /**
     * Test index method
     *
     * @return void
     * @link \App\Controller\UsersController::index()
     */
    public function testIndex(): void
    {
        $this->markTestIncomplete('Not implemented yet.');
    }

    /**
     * Test view method
     *
     * @return void
     * @link \App\Controller\UsersController::view()
     */
    public function testView(): void
    {
        $this->markTestIncomplete('Not implemented yet.');
    }

    public function testLoginAcceptsJsonPayload(): void
    {
        $this->configRequest([
            'headers' => ['Content-Type' => 'application/json'],
        ]);

        $this->post('/users/login', json_encode([
            'email' => 'admin@example.com',
            'password' => 'password123',
        ], JSON_THROW_ON_ERROR));

        $this->assertResponseCode(200);
        $this->assertResponseContains('"success":true');
    }

    public function testSignupRejectsOwnerRoleWithoutAdminAuthentication(): void
    {
        $this->post('/users/signup', [
            'name' => 'Owner Example',
            'email' => 'owner@example.com',
            'phone' => '555-0100',
            'password' => 'password123',
            'role' => 'owner',
        ]);

        $this->assertResponseCode(403);
    }

    /**
     * Test add method
     *
     * @return void
     * @link \App\Controller\UsersController::add()
     */
    public function testAdd(): void
    {
        $this->markTestIncomplete('Not implemented yet.');
    }

    /**
     * Test edit method
     *
     * @return void
     * @link \App\Controller\UsersController::edit()
     */
    public function testEdit(): void
    {
        $this->markTestIncomplete('Not implemented yet.');
    }

    /**
     * Test delete method
     *
     * @return void
     * @link \App\Controller\UsersController::delete()
     */
    public function testDelete(): void
    {
        $this->markTestIncomplete('Not implemented yet.');
    }
}
