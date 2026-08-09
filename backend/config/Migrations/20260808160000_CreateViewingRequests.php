<?php
declare(strict_types=1);

use Migrations\BaseMigration;

class CreateViewingRequests extends BaseMigration
{
    public function change(): void
    {
        $this->table('viewing_requests')
            ->addColumn('listing_id', 'integer')
            ->addColumn('tenant_id', 'integer')
            ->addColumn('preferred_at', 'datetime')
            ->addColumn('message', 'text', ['null' => true])
            ->addColumn('status', 'string', ['limit' => 20, 'default' => 'pending'])
            ->addColumn('created', 'datetime')
            ->addColumn('modified', 'datetime')
            ->addIndex(['listing_id'])
            ->addIndex(['tenant_id'])
            ->addForeignKey('listing_id', 'listings', 'id', ['delete' => 'CASCADE', 'update' => 'CASCADE'])
            ->addForeignKey('tenant_id', 'users', 'id', ['delete' => 'CASCADE', 'update' => 'CASCADE'])
            ->create();
    }
}
