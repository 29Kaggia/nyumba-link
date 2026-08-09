<?php
/**
 * @var \App\View\AppView $this
 * @var \App\Model\Entity\Listing $listing
 */
?>
<div class="row">
    <aside class="column">
        <div class="side-nav">
            <h4 class="heading"><?= __('Actions') ?></h4>
            <?= $this->Html->link(__('Edit Listing'), ['action' => 'edit', $listing->id], ['class' => 'side-nav-item']) ?>
            <?= $this->Form->postLink(__('Delete Listing'), ['action' => 'delete', $listing->id], ['confirm' => __('Are you sure you want to delete # {0}?', $listing->id), 'class' => 'side-nav-item']) ?>
            <?= $this->Html->link(__('List Listings'), ['action' => 'index'], ['class' => 'side-nav-item']) ?>
            <?= $this->Html->link(__('New Listing'), ['action' => 'add'], ['class' => 'side-nav-item']) ?>
        </div>
    </aside>
    <div class="column column-80">
        <div class="listings view content">
            <h3><?= h($listing->title) ?></h3>
            <table>
                <tr>
                    <th><?= __('Title') ?></th>
                    <td><?= h($listing->title) ?></td>
                </tr>
                <tr>
                    <th><?= __('Listing Type') ?></th>
                    <td><?= h($listing->listing_type) ?></td>
                </tr>
                <tr>
                    <th><?= __('Property Type') ?></th>
                    <td><?= h($listing->property_type) ?></td>
                </tr>
                <tr>
                    <th><?= __('Neighborhood') ?></th>
                    <td><?= h($listing->neighborhood) ?></td>
                </tr>
                <tr>
                    <th><?= __('City') ?></th>
                    <td><?= h($listing->city) ?></td>
                </tr>
                <tr>
                    <th><?= __('Address') ?></th>
                    <td><?= h($listing->address) ?></td>
                </tr>
                <tr>
                    <th><?= __('Status') ?></th>
                    <td><?= h($listing->status) ?></td>
                </tr>
                <tr>
                    <th><?= __('Admin') ?></th>
                    <td><?= $listing->hasValue('admin') ? $this->Html->link($listing->admin->name, ['controller' => 'Users', 'action' => 'view', $listing->admin->id]) : '' ?></td>
                </tr>
                <tr>
                    <th><?= __('Id') ?></th>
                    <td><?= $this->Number->format($listing->id) ?></td>
                </tr>
                <tr>
                    <th><?= __('Price') ?></th>
                    <td><?= $this->Number->format($listing->price) ?></td>
                </tr>
                <tr>
                    <th><?= __('Bedrooms') ?></th>
                    <td><?= $listing->bedrooms === null ? '' : $this->Number->format($listing->bedrooms) ?></td>
                </tr>
                <tr>
                    <th><?= __('Bathrooms') ?></th>
                    <td><?= $listing->bathrooms === null ? '' : $this->Number->format($listing->bathrooms) ?></td>
                </tr>
                <tr>
                    <th><?= __('Size Sqft') ?></th>
                    <td><?= $listing->size_sqft === null ? '' : $this->Number->format($listing->size_sqft) ?></td>
                </tr>
                <tr>
                    <th><?= __('Latitude') ?></th>
                    <td><?= $listing->latitude === null ? '' : $this->Number->format($listing->latitude) ?></td>
                </tr>
                <tr>
                    <th><?= __('Longitude') ?></th>
                    <td><?= $listing->longitude === null ? '' : $this->Number->format($listing->longitude) ?></td>
                </tr>
                <tr>
                    <th><?= __('Created') ?></th>
                    <td><?= h($listing->created) ?></td>
                </tr>
                <tr>
                    <th><?= __('Modified') ?></th>
                    <td><?= h($listing->modified) ?></td>
                </tr>
            </table>
            <div class="text">
                <strong><?= __('Description') ?></strong>
                <blockquote>
                    <?= $this->Text->autoParagraph(h($listing->description)); ?>
                </blockquote>
            </div>
            <div class="related">
                <h4><?= __('Related Favorites') ?></h4>
                <?php if (!empty($listing->favorites)) : ?>
                <div class="table-responsive">
                    <table>
                        <tr>
                            <th><?= __('Id') ?></th>
                            <th><?= __('User Id') ?></th>
                            <th><?= __('Created') ?></th>
                            <th class="actions"><?= __('Actions') ?></th>
                        </tr>
                        <?php foreach ($listing->favorites as $favorite) : ?>
                        <tr>
                            <td><?= h($favorite->id) ?></td>
                            <td><?= h($favorite->user_id) ?></td>
                            <td><?= h($favorite->created) ?></td>
                            <td class="actions">
                                <?= $this->Html->link(__('View'), ['controller' => 'Favorites', 'action' => 'view', $favorite->id]) ?>
                                <?= $this->Html->link(__('Edit'), ['controller' => 'Favorites', 'action' => 'edit', $favorite->id]) ?>
                                <?= $this->Form->postLink(
                                    __('Delete'),
                                    ['controller' => 'Favorites', 'action' => 'delete', $favorite->id],
                                    [
                                        'method' => 'delete',
                                        'confirm' => __('Are you sure you want to delete # {0}?', $favorite->id),
                                    ]
                                ) ?>
                            </td>
                        </tr>
                        <?php endforeach; ?>
                    </table>
                </div>
                <?php endif; ?>
            </div>
            <div class="related">
                <h4><?= __('Related Listing Images') ?></h4>
                <?php if (!empty($listing->listing_images)) : ?>
                <div class="table-responsive">
                    <table>
                        <tr>
                            <th><?= __('Id') ?></th>
                            <th><?= __('Image Path') ?></th>
                            <th><?= __('Is Primary') ?></th>
                            <th><?= __('Created') ?></th>
                            <th class="actions"><?= __('Actions') ?></th>
                        </tr>
                        <?php foreach ($listing->listing_images as $listingImage) : ?>
                        <tr>
                            <td><?= h($listingImage->id) ?></td>
                            <td><?= h($listingImage->image_path) ?></td>
                            <td><?= h($listingImage->is_primary) ?></td>
                            <td><?= h($listingImage->created) ?></td>
                            <td class="actions">
                                <?= $this->Html->link(__('View'), ['controller' => 'ListingImages', 'action' => 'view', $listingImage->id]) ?>
                                <?= $this->Html->link(__('Edit'), ['controller' => 'ListingImages', 'action' => 'edit', $listingImage->id]) ?>
                                <?= $this->Form->postLink(
                                    __('Delete'),
                                    ['controller' => 'ListingImages', 'action' => 'delete', $listingImage->id],
                                    [
                                        'method' => 'delete',
                                        'confirm' => __('Are you sure you want to delete # {0}?', $listingImage->id),
                                    ]
                                ) ?>
                            </td>
                        </tr>
                        <?php endforeach; ?>
                    </table>
                </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</div>