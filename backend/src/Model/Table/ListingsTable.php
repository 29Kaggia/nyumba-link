<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * Listings Model
 *
 * @property \App\Model\Table\UsersTable&\Cake\ORM\Association\BelongsTo $Admins
 * @property \App\Model\Table\FavoritesTable&\Cake\ORM\Association\HasMany $Favorites
 * @property \App\Model\Table\ListingImagesTable&\Cake\ORM\Association\HasMany $ListingImages
 *
 * @method \App\Model\Entity\Listing newEmptyEntity()
 * @method \App\Model\Entity\Listing newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\Listing> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\Listing get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\Listing findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\Listing patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\Listing> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\Listing|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\Listing saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\Listing>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Listing>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Listing>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Listing> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Listing>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Listing>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Listing>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Listing> deleteManyOrFail(iterable $entities, array $options = [])
 *
 * @mixin \Cake\ORM\Behavior\TimestampBehavior
 */
class ListingsTable extends Table
{
    /**
     * Initialize method
     *
     * @param array<string, mixed> $config The configuration for the Table.
     * @return void
     */
    public function initialize(array $config): void
    {
        parent::initialize($config);

        $this->setTable('listings');
        $this->setDisplayField('title');
        $this->setPrimaryKey('id');

        $this->addBehavior('Timestamp');

        $this->belongsTo('Admins', [
            'foreignKey' => 'admin_id',
            'className' => 'Users',
            // Public listings must remain visible even when the account that
            // originally created one has been removed.
            'joinType' => 'LEFT',
        ]);
        $this->hasMany('Favorites', [
            'foreignKey' => 'listing_id',
        ]);
        $this->hasMany('ListingImages', [
            'foreignKey' => 'listing_id',
        ]);
        $this->hasMany('ViewingRequests', [
            'foreignKey' => 'listing_id',
        ]);
    }

    /**
     * Default validation rules.
     *
     * @param \Cake\Validation\Validator $validator Validator instance.
     * @return \Cake\Validation\Validator
     */
    public function validationDefault(Validator $validator): Validator
    {
        $validator
            ->scalar('title')
            ->maxLength('title', 150)
            ->requirePresence('title', 'create')
            ->notEmptyString('title');

        $validator
            ->scalar('description')
            ->allowEmptyString('description');

        $validator
            ->decimal('price')
            ->requirePresence('price', 'create')
            ->notEmptyString('price');

        $validator
            ->scalar('listing_type')
            ->maxLength('listing_type', 10)
            ->requirePresence('listing_type', 'create')
            ->notEmptyString('listing_type');

        $validator
            ->scalar('property_type')
            ->maxLength('property_type', 20)
            ->requirePresence('property_type', 'create')
            ->notEmptyString('property_type');

        $validator
            ->integer('bedrooms')
            ->allowEmptyString('bedrooms');

        $validator
            ->integer('bathrooms')
            ->allowEmptyString('bathrooms');

        $validator
            ->integer('size_sqft')
            ->allowEmptyString('size_sqft');

        $validator
            ->scalar('neighborhood')
            ->maxLength('neighborhood', 100)
            ->requirePresence('neighborhood', 'create')
            ->notEmptyString('neighborhood');

        $validator
            ->scalar('city')
            ->maxLength('city', 50)
            ->notEmptyString('city');

        $validator
            ->scalar('address')
            ->maxLength('address', 255)
            ->allowEmptyString('address');

        $validator
            ->scalar('image_url')
            ->maxLength('image_url', 255)
            ->allowEmptyString('image_url');

        $validator
            ->decimal('latitude')
            ->allowEmptyString('latitude');

        $validator
            ->decimal('longitude')
            ->allowEmptyString('longitude');

        $validator
            ->scalar('status')
            ->maxLength('status', 20)
            ->notEmptyString('status');

        $validator
            ->integer('admin_id')
            ->notEmptyString('admin_id');

        return $validator;
    }

    /**
     * Returns a rules checker object that will be used for validating
     * application integrity.
     *
     * @param \Cake\ORM\RulesChecker $rules The rules object to be modified.
     * @return \Cake\ORM\RulesChecker
     */
    public function buildRules(RulesChecker $rules): RulesChecker
    {
        $rules->add($rules->existsIn(['admin_id'], 'Admins'), ['errorField' => 'admin_id']);

        return $rules;
    }
}
