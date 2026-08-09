<?php
declare(strict_types=1);

use Migrations\BaseMigration;

class CreateFavorites extends BaseMigration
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
    $table = $this->table('favorites');
    $table->addColumn('user_id', 'integer')
          ->addColumn('listing_id', 'integer')
          ->addColumn('created', 'datetime')
          ->addIndex(['user_id'])
          ->addIndex(['listing_id'])
          ->addIndex(['user_id', 'listing_id'], ['unique' => true]) // prevent duplicate favorites
          ->addForeignKey('user_id', 'users', 'id', ['delete' => 'CASCADE', 'update' => 'CASCADE'])
          ->addForeignKey('listing_id', 'listings', 'id', ['delete' => 'CASCADE', 'update' => 'CASCADE'])
          ->create();
}
}
