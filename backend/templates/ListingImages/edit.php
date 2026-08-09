<?php
/**
 * @var \App\View\AppView $this
 * @var \App\Model\Entity\ListingImage $listingImage
 * @var string[]|\Cake\Collection\CollectionInterface $listings
 */
?>
<div class="row">
    <aside class="column">
        <div class="side-nav">
            <h4 class="heading"><?= __('Actions') ?></h4>
            <?= $this->Form->postLink(
                __('Delete'),
                ['action' => 'delete', $listingImage->id],
                ['confirm' => __('Are you sure you want to delete # {0}?', $listingImage->id), 'class' => 'side-nav-item']
            ) ?>
            <?= $this->Html->link(__('List Listing Images'), ['action' => 'index'], ['class' => 'side-nav-item']) ?>
        </div>
    </aside>
    <div class="column column-80">
        <div class="listingImages form content">
            <?= $this->Form->create($listingImage) ?>
            <fieldset>
                <legend><?= __('Edit Listing Image') ?></legend>
                <?php
                    echo $this->Form->control('listing_id', ['options' => $listings]);
                    echo $this->Form->control('image_path');
                    echo $this->Form->control('is_primary');
                ?>
            </fieldset>
            <?= $this->Form->button(__('Submit')) ?>
            <?= $this->Form->end() ?>
        </div>
    </div>
</div>
