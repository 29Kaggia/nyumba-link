<?php
declare(strict_types=1);

namespace App\Model\Entity;

use Cake\ORM\Entity;

/**
 * Listing Entity
 *
 * @property int $id
 * @property string $title
 * @property string|null $description
 * @property string $price
 * @property string $listing_type
 * @property string $property_type
 * @property int|null $bedrooms
 * @property int|null $bathrooms
 * @property int|null $size_sqft
 * @property string $neighborhood
 * @property string $city
 * @property string|null $address
 * @property string|null $latitude
 * @property string|null $longitude
 * @property string $status
 * @property int $admin_id
 * @property \Cake\I18n\DateTime $created
 * @property \Cake\I18n\DateTime $modified
 *
 * @property \App\Model\Entity\User $admin
 * @property \App\Model\Entity\Favorite[] $favorites
 * @property \App\Model\Entity\ListingImage[] $listing_images
 */
class Listing extends Entity
{
    /**
     * Fields that can be mass assigned using newEntity() or patchEntity().
     *
     * Note that when '*' is set to true, this allows all unspecified fields to
     * be mass assigned. For security purposes, it is advised to set '*' to false
     * (or remove it), and explicitly make individual fields accessible as needed.
     *
     * @var array<string, bool>
     */
    protected array $_accessible = [
        'title' => true,
        'description' => true,
        'price' => true,
        'listing_type' => true,
        'property_type' => true,
        'bedrooms' => true,
        'bathrooms' => true,
        'size_sqft' => true,
        'neighborhood' => true,
        'city' => true,
        'address' => true,
        'image_url' => true,
        'latitude' => true,
        'longitude' => true,
        'status' => true,
        'admin_id' => true,
        'created' => true,
        'modified' => true,
        'admin' => true,
        'favorites' => true,
        'listing_images' => true,
    ];
}
