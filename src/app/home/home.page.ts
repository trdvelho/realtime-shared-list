import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { RouterModule, Router } from '@angular/router';
import { GroceryService, ListMetadata } from '../services/grocery.service';
import { I18nService, TranslatePipe } from '../services/i18n.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterModule, TranslatePipe]
})
export class HomePage {
  lists$: Observable<ListMetadata[]>;

  newListName = '';
  editingListId: string | null = null;
  editingListName = '';

  constructor(
    private router: Router,
    private groceryService: GroceryService,
    private toastController: ToastController,
    private alertController: AlertController,
    public i18n: I18nService
  ) {
    this.lists$ = this.groceryService.getAllLists();
  }

  async createList() {
    if (!this.newListName || this.newListName.trim().length === 0) {
      const toast = await this.toastController.create({
        message: this.i18n.t('home.listNameEmpty'),
        duration: 2000,
        color: 'danger'
      });
      toast.present();
      return;
    }

    try {
      const listId = await this.groceryService.createList(this.newListName);
      this.newListName = ''; // Reset input
      this.router.navigate(['/list', listId]);
    } catch (error) {
      console.error('Error creating list:', error);
    }
  }

  navigateToList(listId: string) {
    this.router.navigate(['/list', listId]);
  }

  async deleteList(listId: string, event: Event) {
    event.stopPropagation();

    const alert = await this.alertController.create({
      header: this.i18n.t('home.deleteHeader'),
      message: this.i18n.t('home.deleteMessage'),
      buttons: [
        {
          text: this.i18n.t('home.cancel'),
          role: 'cancel'
        },
        {
          text: this.i18n.t('home.delete'),
          role: 'destructive',
          handler: async () => {
            await this.groceryService.deleteList(listId);
            const toast = await this.toastController.create({
              message: this.i18n.t('home.listDeleted'),
              duration: 2000,
              color: 'success'
            });
            toast.present();
          }
        }
      ]
    });
    await alert.present();
  }

  startEditing(list: any, event: Event) {
    event.stopPropagation();
    this.editingListId = list.id;
    this.editingListName = list.name || '';
  }

  cancelEditing(event: Event) {
    event.stopPropagation();
    this.editingListId = null;
    this.editingListName = '';
  }

  async saveListName(listId: string, event: Event) {
    event.stopPropagation();
    if (!this.editingListName.trim()) {
      const toast = await this.toastController.create({
        message: this.i18n.t('home.listNameEmpty'),
        duration: 2000,
        color: 'danger'
      });
      toast.present();
      return;
    }
    try {
      await this.groceryService.renameList(listId, this.editingListName);
      const toast = await this.toastController.create({
        message: this.i18n.t('home.listRenamed'),
        duration: 1500,
        color: 'success'
      });
      toast.present();
    } catch (error) {
      console.error('Error renaming list:', error);
    }
    this.editingListId = null;
    this.editingListName = '';
  }
}
