<?php
declare(strict_types=1);

namespace App\Test\Fixture;

use Cake\TestSuite\Fixture\TestFixture;

/**
 * UsersFixture
 */
class UsersFixture extends TestFixture
{
    /**
     * Init method
     *
     * @return void
     */
    public function init(): void
    {
        $this->records = [
            [
                'id' => 1,
                'name' => 'Lorem ipsum dolor sit amet',
                'email' => 'admin@example.com',
                'password' => '$2y$10$OAthR5oyZCvrP12PkKN9keWQDqfr/79Pz7bN8nKMlw2F6K2FRwW8m',
                'phone' => 'Lorem ipsum dolor ',
                'role' => 'admin',
                'created' => '2026-08-05 18:06:09',
                'modified' => '2026-08-05 18:06:09',
            ],
        ];
        parent::init();
    }
}
