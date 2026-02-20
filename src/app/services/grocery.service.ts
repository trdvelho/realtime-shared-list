import { Injectable, inject, signal, computed } from '@angular/core';
import { Firestore, collection, collectionData, doc, addDoc, updateDoc, deleteDoc, getDoc, setDoc, query, orderBy, where } from '@angular/fire/firestore';
import { Auth, signInAnonymously, user, User } from '@angular/fire/auth';
import { Observable, Subscription, of, switchMap } from 'rxjs';

export interface ListMetadata {
    id: string;
    name: string;
    createdAt: string;
    itemCount?: number;
    ownerId?: string;
}

export interface GroceryItem {
    id?: string;
    name: string;
    checked: boolean;
    createdAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class GroceryService {
    private firestore = inject(Firestore);
    private auth = inject(Auth);

    private _items = signal<GroceryItem[]>([]);
    private _loading = signal<boolean>(false);
    private _currentListId = signal<string | null>(null);
    private _currentList = signal<ListMetadata | null>(null);
    private _user = signal<User | null>(null);

    private itemsSubscription?: Subscription;

    // Selectors
    readonly items = computed(() => this._items());
    readonly loading = computed(() => this._loading());
    readonly currentListId = computed(() => this._currentListId());
    readonly currentList = computed(() => this._currentList());
    readonly currentUser = computed(() => this._user());

    constructor() {
        // Initialize Auth
        signInAnonymously(this.auth).then(userCredential => {
            console.log('Signed in anonymously:', userCredential.user.uid);
            this._user.set(userCredential.user);
        }).catch(error => {
            console.error('Anonymous auth failed:', error);
        });

        // Listen to auth state changes
        user(this.auth).subscribe(user => {
            this._user.set(user);
        });
    }

    getAllLists(): Observable<ListMetadata[]> {
        return user(this.auth).pipe(
            switchMap(u => {
                console.log('User:', u);
                if (!u) return of([]);
                const listsCollection = collection(this.firestore, 'lists');
                // Query lists owned by this user
                const q = query(
                    listsCollection,
                    where('ownerId', '==', u.uid),
                    orderBy('createdAt', 'desc')
                );

                console.log('Query:', q);
                return collectionData(q, { idField: 'id' }) as Observable<ListMetadata[]>;
            })
        );
    }

    async createList(name: string): Promise<string> {
        const u = this._user();
        if (!u) throw new Error('User not authenticated');

        const listId = crypto.randomUUID();
        const listRef = doc(this.firestore, `lists/${listId}`);

        await setDoc(listRef, {
            id: listId,
            name,
            createdAt: new Date().toISOString(),
            itemCount: 0,
            ownerId: u.uid
        });
        console.log('Created new personal list:', listId);
        return listId;
    }

    async ensureListExists(listId: string) {
        try {
            const listRef = doc(this.firestore, `lists/${listId}`);
            const snapshot = await getDoc(listRef);

            if (!snapshot.exists()) {
                const u = this._user();
                const data: any = {
                    id: listId,
                    name: 'My Grocery List', // Default name for auto-created lists
                    createdAt: new Date().toISOString(),
                    itemCount: 0
                };

                if (u) {
                    data.ownerId = u.uid;
                }

                await setDoc(listRef, data);
                console.log('Created new list document (via ensure):', listId);
            }
        } catch (error) {
            console.error('Error ensuring list exists:', error);
        }
    }

    async initializeList(listId: string) {
        console.log('Initializing Firestore list with ID:', listId);
        this._currentListId.set(listId);
        this._loading.set(true);

        // Ensure the list document exists so it shows up in queries
        await this.ensureListExists(listId);

        // Fetch list metadata
        try {
            const listRef = doc(this.firestore, `lists/${listId}`);
            const snapshot = await getDoc(listRef);
            if (snapshot.exists()) {
                this._currentList.set(snapshot.data() as ListMetadata);
            }
        } catch (e) {
            console.error('Error fetching list metadata:', e);
        }


        if (this.itemsSubscription) {
            this.itemsSubscription.unsubscribe();
        }

        const itemsCollection = collection(this.firestore, `lists/${listId}/items`);
        // Basic query to order by creation time could be added here if we had a timestamp
        const q = query(itemsCollection, orderBy('createdAt', 'asc')); // Optional: order items

        // Note: collectionData returns the data, we might want to manually sort if not using query
        // But let's use query if we can. 
        // Wait, did I import query and orderBy? Yes I will. 
        // Actually, for query to work, we need indexes possibly? 
        // For basic auto-id collections, default index might work for simple fields. 
        // Let's stick to simple collectionData(itemsCollection) if query causes issues without index.
        // But user might want order. Let's try simple first to match previous behavior, 
        // OR better yet, include createdAt in items and sort in memory or query.
        // The previous code didn't use query. I'll stick to previous behavior for items to minimize risk, 
        // BUT I will use query for lists in getAllLists.

        const items$ = collectionData(itemsCollection, { idField: 'id' }) as Observable<GroceryItem[]>;

        this.itemsSubscription = items$.subscribe({
            next: (items) => {
                console.log('Firestore data received:', items);
                // updating item count on the list doc could happen here too, theoretically
                this._items.set(items);
                this._loading.set(false);
            },
            error: (error) => {
                console.error('Firestore read error:', error);
                this._loading.set(false);
            }
        });
    }

    async addItem(name: string) {
        const listId = this._currentListId();
        console.log('addItem called (Firestore). List ID:', listId, 'Name:', name);
        if (!listId) {
            console.error('Cannot add item: List ID is missing');
            return;
        }

        // Ensure list exists before adding item (just in case initialize didn't finish or failed)
        await this.ensureListExists(listId);

        try {
            const itemsCollection = collection(this.firestore, `lists/${listId}/items`);
            await addDoc(itemsCollection, {
                name,
                checked: false,
                createdAt: new Date().toISOString()
            });
            console.log('Firestore write successful');
        } catch (err) {
            console.error('Firestore write failed:', err);
            throw err;
        }
    }

    async toggleItem(itemId: string, checked: boolean) {
        const listId = this._currentListId();
        if (!listId) return;

        const itemDoc = doc(this.firestore, `lists/${listId}/items/${itemId}`);
        await updateDoc(itemDoc, { checked });
    }

    async removeItem(itemId: string) {
        const listId = this._currentListId();
        if (!listId) return;

        const itemDoc = doc(this.firestore, `lists/${listId}/items/${itemId}`);
        await deleteDoc(itemDoc);
    }

    async renameList(listId: string, newName: string): Promise<void> {
        if (!listId || !newName.trim()) return;
        try {
            const listRef = doc(this.firestore, `lists/${listId}`);
            await updateDoc(listRef, { name: newName.trim() });
            console.log('List renamed:', listId, newName);
        } catch (error) {
            console.error('Error renaming list:', error);
            throw error;
        }
    }

    async deleteList(listId: string): Promise<void> {
        if (!listId) return;
        try {
            const listRef = doc(this.firestore, `lists/${listId}`);
            await deleteDoc(listRef);
            console.log('List deleted:', listId);
        } catch (error) {
            console.error('Error deleting list:', error);
            throw error;
        }
    }
}
