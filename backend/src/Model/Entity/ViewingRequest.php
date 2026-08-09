<?php
declare(strict_types=1);

namespace App\Model\Entity;

use Cake\ORM\Entity;

class ViewingRequest extends Entity
{
    protected array $_accessible = [
        'listing_id' => true,
        'tenant_id' => true,
        'preferred_at' => true,
        'message' => true,
        'status' => true,
        'created' => true,
        'modified' => true,
        'listing' => true,
        'tenant' => true,
    ];
}
