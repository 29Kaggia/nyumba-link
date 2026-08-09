<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

class ViewingRequestsTable extends Table
{
    public function initialize(array $config): void
    {
        parent::initialize($config);

        $this->setTable('viewing_requests');
        $this->setPrimaryKey('id');
        $this->addBehavior('Timestamp');
        $this->belongsTo('Listings', ['foreignKey' => 'listing_id', 'joinType' => 'INNER']);
        $this->belongsTo('Tenants', ['className' => 'Users', 'foreignKey' => 'tenant_id', 'joinType' => 'INNER']);
    }

    public function validationDefault(Validator $validator): Validator
    {
        $validator->integer('listing_id')->notEmptyString('listing_id');
        $validator->integer('tenant_id')->notEmptyString('tenant_id');
        $validator->dateTime('preferred_at')->requirePresence('preferred_at', 'create')->notEmptyDateTime('preferred_at');
        $validator->scalar('message')->maxLength('message', 1000)->allowEmptyString('message');
        $validator->scalar('status')->inList('status', ['pending', 'approved', 'declined', 'rescheduled'])->notEmptyString('status');

        return $validator;
    }

    public function buildRules(RulesChecker $rules): RulesChecker
    {
        $rules->add($rules->existsIn(['listing_id'], 'Listings'), ['errorField' => 'listing_id']);
        $rules->add($rules->existsIn(['tenant_id'], 'Tenants'), ['errorField' => 'tenant_id']);

        return $rules;
    }
}
