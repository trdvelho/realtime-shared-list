import { Injectable, signal, computed, Pipe, PipeTransform } from '@angular/core';

export type Lang = 'en' | 'fr';

const translations: Record<Lang, Record<string, string>> = {
    en: {
        'home.title': 'Shared Groceries',
        'home.subtitle': 'Collaborate on shopping lists in real-time.',
        'home.createTitle': 'Create New List',
        'home.createSubtitle': 'Start a new shared list instantly.',
        'home.inputPlaceholder': 'Enter list name',
        'home.existingLists': 'Existing Lists',
        'home.untitledList': 'Untitled List',
        'home.listNameEmpty': 'List name cannot be empty.',
        'home.listDeleted': 'List deleted.',
        'home.listRenamed': 'List renamed.',
        'home.deleteHeader': 'Delete List',
        'home.deleteMessage': 'Are you sure you want to delete this list? This cannot be undone.',
        'home.cancel': 'Cancel',
        'home.delete': 'Delete',
        'list.defaultTitle': 'Grocery List',
        'list.emptyTitle': 'Your list is empty',
        'list.emptySubtitle': 'Add items below to get started.',
        'list.addPlaceholder': 'Add item...',
        'list.linkCopied': 'Link copied to clipboard!',
    },
    fr: {
        'home.title': 'Épiceries Partagées',
        'home.subtitle': 'Collabores sur vos listes de épicerie en temps réel.',
        'home.createTitle': 'Créer une nouvelle liste',
        'home.createSubtitle': 'Créez une liste partagée instantanément.',
        'home.inputPlaceholder': 'Nom de la liste',
        'home.existingLists': 'Listes existantes',
        'home.untitledList': 'Liste sans titre',
        'home.listNameEmpty': 'Le nom de la liste ne peut pas être vide.',
        'home.listDeleted': 'Liste supprimée.',
        'home.listRenamed': 'Liste renommée.',
        'home.deleteHeader': 'Supprimer la liste',
        'home.deleteMessage': 'Êtes-vous sûr de vouloir supprimer cette liste ? Cette action est irréversible.',
        'home.cancel': 'Annuler',
        'home.delete': 'Supprimer',
        'list.defaultTitle': 'Liste de courses',
        'list.emptyTitle': 'Votre liste est vide',
        'list.emptySubtitle': 'Ajoutez des articles ci-dessous pour commencer.',
        'list.addPlaceholder': 'Ajouter un article...',
        'list.linkCopied': 'Lien copié dans le presse-papiers !',
    }
};

@Injectable({ providedIn: 'root' })
export class I18nService {
    private _lang = signal<Lang>((localStorage.getItem('lang') as Lang) || 'en');

    readonly lang = computed(() => this._lang());

    t(key: string): string {
        return translations[this._lang()][key] || key;
    }

    setLang(lang: Lang) {
        this._lang.set(lang);
        localStorage.setItem('lang', lang);
    }

    toggleLang() {
        this.setLang(this._lang() === 'en' ? 'fr' : 'en');
    }
}

@Pipe({ name: 'translate', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
    constructor(private i18n: I18nService) { }

    transform(key: string): string {
        return this.i18n.t(key);
    }
}
