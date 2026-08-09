<?php
declare(strict_types=1);

use Migrations\BaseMigration;

class AddImageUrlToListings extends BaseMigration
{
    public function change(): void
    {
        $table = $this->table('listings');
        if ($table->hasColumn('image_url')) {
            return;
        }

        $table->addColumn('image_url', 'string', [
            'limit' => 255,
            'null' => true,
            'default' => null,
        ])
        ->save();
    }
}
