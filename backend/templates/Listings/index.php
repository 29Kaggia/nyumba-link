<?php
/**
 * @var \App\View\AppView $this
 * @var iterable<\App\Model\Entity\Listing> $listings
 */
?>
<div class="listings index content">
    <?= $this->Html->link(__('New Listing'), ['action' => 'add'], ['class' => 'button float-right']) ?>
    <h3><?= __('Listings') ?></h3>
    <div class="table-responsive">
        <table>
            <thead>
                <tr>
                    <th><?= $this->Paginator->sort('id') ?></th>
                    <th><?= $this->Paginator->sort('title') ?></th>
                    <th><?= $this->Paginator->sort('price') ?></th>
                    <th><?= $this->Paginator->sort('listing_type') ?></th>
                    <th><?= $this->Paginator->sort('property_type') ?></th>
                    <th><?= $this->Paginator->sort('bedrooms') ?></th>
                    <th><?= $this->Paginator->sort('bathrooms') ?></th>
                    <th><?= $this->Paginator->sort('size_sqft') ?></th>
                    <th><?= $this->Paginator->sort('neighborhood') ?></th>
                    <th><?= $this->Paginator->sort('city') ?></th>
                    <th><?= $this->Paginator->sort('address') ?></th>
                    <th><?= $this->Paginator->sort('latitude') ?></th>
                    <th><?= $this->Paginator->sort('longitude') ?></th>
                    <th><?= $this->Paginator->sort('status') ?></th>
                    <th><?= $this->Paginator->sort('admin_id') ?></th>
                    <th><?= $this->Paginator->sort('created') ?></th>
                    <th><?= $this->Paginator->sort('modified') ?></th>
                    <th class="actions"><?= __('Actions') ?></th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($listings as $listing): ?>
                <tr>
                    <td><?= $this->Number->format($listing->id) ?></td>
                    <td><?= h($listing->title) ?></td>
                    <td><?= $this->Number->format($listing->price) ?></td>
                    <td><?= h($listing->listing_type) ?></td>
                    <td><?= h($listing->property_type) ?></td>
                    <td><?= $listing->bedrooms === null ? '' : $this->Number->format($listing->bedrooms) ?></td>
                    <td><?= $listing->bathrooms === null ? '' : $this->Number->format($listing->bathrooms) ?></td>
                    <td><?= $listing->size_sqft === null ? '' : $this->Number->format($listing->size_sqft) ?></td>
                    <td><?= h($listing->neighborhood) ?></td>
                    <td><?= h($listing->city) ?></td>
                    <td><?= h($listing->address) ?></td>
                    <td><?= $listing->latitude === null ? '' : $this->Number->format($listing->latitude) ?></td>
                    <td><?= $listing->longitude === null ? '' : $this->Number->format($listing->longitude) ?></td>
                    <td><?= h($listing->status) ?></td>
                    <td><?= $listing->hasValue('admin') ? $this->Html->link($listing->admin->name, ['controller' => 'Users', 'action' => 'view', $listing->admin->id]) : '' ?></td>
                    <td><?= h($listing->created) ?></td>
                    <td><?= h($listing->modified) ?></td>
                    <td class="actions">
                        <?= $this->Html->link(__('View'), ['action' => 'view', $listing->id]) ?>
                        <?= $this->Html->link(__('Edit'), ['action' => 'edit', $listing->id]) ?>
                        <?= $this->Form->postLink(
                            __('Delete'),
                            ['action' => 'delete', $listing->id],
                            [
                                'method' => 'delete',
                                'confirm' => __('Are you sure you want to delete # {0}?', $listing->id),
                            ]
                        ) ?>
                    </td>
                </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
    <div class="paginator">
        <ul class="pagination">
            <?= $this->Paginator->first('<< ' . __('first')) ?>
            <?= $this->Paginator->prev('< ' . __('previous')) ?>
            <?= $this->Paginator->numbers() ?>
            <?= $this->Paginator->next(__('next') . ' >') ?>
            <?= $this->Paginator->last(__('last') . ' >>') ?>
        </ul>
        <p><?= $this->Paginator->counter(__('Page {{page}} of {{pages}}, showing {{current}} record(s) out of {{count}} total')) ?></p>
    </div>
</div>