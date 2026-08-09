<?php
declare(strict_types=1);

use Migrations\BaseMigration;

class CreateListingImages extends BaseMigration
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
    $table = $this->table('listing_images');
    $table->addColumn('listing_id', 'integer')
          ->addColumn('image_path', 'string', ['limit' => 255])
          ->addColumn('is_primary', 'boolean', ['default' => false])
          ->addColumn('created', 'datetime')
          ->addIndex(['listing_id'])
          ->addForeignKey('listing_id', 'listings', 'id', ['delete' => 'CASCADE', 'update' => 'CASCADE'])
          ->create();
}
}
