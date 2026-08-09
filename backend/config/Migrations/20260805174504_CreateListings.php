<?php
declare(strict_types=1);

use Migrations\BaseMigration;

class CreateListings extends BaseMigration
{
    /**
     * Change Method.
     *
     * More information on this method is available here:
     * https://book.cakephp.org/migrations/5/guides/writing-migrations/migration-methods.html#the-change-method
     *
     * @return void
     */
   public function change(): void
{
    $table = $this->table('listings');
    $table->addColumn('title', 'string', ['limit' => 150])
          ->addColumn('description', 'text', ['null' => true])
          ->addColumn('price', 'decimal', ['precision' => 12, 'scale' => 2])
          ->addColumn('listing_type', 'string', ['limit' => 10]) // rent/sale
          ->addColumn('property_type', 'string', ['limit' => 20]) // apartment/house/bedsitter/studio
          ->addColumn('bedrooms', 'integer', ['null' => true])
          ->addColumn('bathrooms', 'integer', ['null' => true])
          ->addColumn('size_sqft', 'integer', ['null' => true])
          ->addColumn('neighborhood', 'string', ['limit' => 100])
          ->addColumn('city', 'string', ['limit' => 50, 'default' => 'Nairobi'])
          ->addColumn('address', 'string', ['limit' => 255, 'null' => true])
          ->addColumn('latitude', 'decimal', ['precision' => 10, 'scale' => 6, 'null' => true])
          ->addColumn('longitude', 'decimal', ['precision' => 10, 'scale' => 6, 'null' => true])
          ->addColumn('status', 'string', ['limit' => 20, 'default' => 'available'])
          ->addColumn('admin_id', 'integer', ['null' => false])
          ->addColumn('created', 'datetime')
          ->addColumn('modified', 'datetime')
          ->addIndex(['admin_id'])
          ->addForeignKey('admin_id', 'users', 'id', ['delete' => 'CASCADE', 'update' => 'CASCADE'])
          ->create();
}
}
