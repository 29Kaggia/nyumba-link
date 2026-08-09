<?php
/**
 * @var \App\View\AppView $this
 * @var \App\Model\Entity\ListingImage $listingImage
 */
?>
<div class="row">
    <aside class="column">
        <div class="side-nav">
            <h4 class="heading"><?= __('Actions') ?></h4>
            <?= $this->Html->link(__('Edit Listing Image'), ['action' => 'edit', $listingImage->id], ['class' => 'side-nav-item']) ?>
            <?= $this->Form->postLink(__('Delete Listing Image'), ['action' => 'delete', $listingImage->id], ['confirm' => __('Are you sure you want to delete # {0}?', $listingImage->id), 'class' => 'side-nav-item']) ?>
            <?= $this->Html->link(__('List Listing Images'), ['action' => 'index'], ['class' => 'side-nav-item']) ?>
            <?= $this->Html->link(__('New Listing Image'), ['action' => 'add'], ['class' => 'side-nav-item']) ?>
        </div>
    </aside>
    <div class="column column-80">
        <div class="listingImages view content">
            <h3><?= h($listingImage->image_path) ?></h3>
            <table>
                <tr>
                    <th><?= __('Listing') ?></th>
                    <td><?= $listingImage->hasValue('listing') ? $this->Html->link($listingImage->listing->title, ['controller' => 'Listings', 'action' => 'view', $listingImage->listing->id]) : '' ?></td>
                </tr>
                <tr>
                    <th><?= __('Image Path') ?></th>
                    <td><?= h($listingImage->image_path) ?></td>
                </tr>
                <tr>
                    <th><?= __('Id') ?></th>
                    <td><?= $this->Number->format($listingImage->id) ?></td>
                </tr>
                <tr>
                    <th><?= __('Created') ?></th>
                    <td><?= h($listingImage->created) ?></td>
                </tr>
                <tr>
                    <th><?= __('Is Primary') ?></th>
                    <td><?= $listingImage->is_primary ? __('Yes') : __('No'); ?></td>
                </tr>
            </table>
        </div>
    </div>
</div>