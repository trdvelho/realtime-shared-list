import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { GroceryService } from '../services/grocery.service';
import { I18nService, TranslatePipe } from '../services/i18n.service';
import { ToastController } from '@ionic/angular';

@Component({
    selector: 'app-list',
    templateUrl: './list.page.html',
    styleUrls: ['./list.page.scss'],
    standalone: true,
    imports: [CommonModule, FormsModule, IonicModule, RouterModule, TranslatePipe]
})
export class ListPage implements OnInit {
    newItemName = signal('');

    constructor(
        private route: ActivatedRoute,
        public groceryService: GroceryService,
        public i18n: I18nService,
        private toastCtrl: ToastController
    ) { }

    ngOnInit() {
        const listId = this.route.snapshot.paramMap.get('id');
        if (listId) {
            this.groceryService.initializeList(listId);
        }
    }

    async addItem() {
        const name = this.newItemName().trim();
        if (name) {
            console.log('Adding item:', name);
            try {
                await this.groceryService.addItem(name);
                this.newItemName.set('');
                console.log('Item added');
            } catch (error) {
                console.error('Error adding item:', error);
            }
        }
    }

    toggleItem(item: any) {
        this.groceryService.toggleItem(item.id, !item.checked);
    }

    deleteItem(item: any) {
        this.groceryService.removeItem(item.id);
    }

    async shareList() {
        const url = window.location.href;
        await navigator.clipboard.writeText(url);
        const toast = await this.toastCtrl.create({
            message: this.i18n.t('list.linkCopied'),
            duration: 2000,
            position: 'bottom',
            color: 'dark'
        });
        toast.present();
    }
}
