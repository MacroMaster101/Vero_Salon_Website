'use client';
import { LIMITS } from '@/lib/admin/form-limits';
import { useState } from 'react';
import { ListToolbar, type FilterChip } from '@/components/admin/list-toolbar';
import { Field, TextInput, Switch, DeleteForm } from '@/components/admin/form-kit';
import { CategoryHero } from '@/components/admin/category-card';
import { Icon } from '@/components/ui/icon';
import { useView } from '@/components/admin/use-view';
import { DragHandle, DragList } from '@/components/admin/drag-list';
import { saveOrder } from '@/lib/admin/order-actions';
import { FormModal } from '@/components/admin/form-modal';
import { ImageField } from '@/components/admin/image-field';
import { VideoField } from '@/components/admin/video-field';
import { MediaCard, CardImg } from '@/components/admin/media-card';
import { useViewMode } from '@/components/admin/use-view-mode';
import { ViewToggle } from '@/components/admin/view-toggle';
import { createGalleryItem, updateGalleryItem, deleteGalleryItem } from './actions';
import type { GalleryItem } from '@/lib/supabase/types';
import { useT } from '@/lib/i18n/locale-context';
import { lookCategories, looksOf, same } from '@/lib/look-categories';
import { AddLookCategory, CategoryPicture, LookCategories } from './look-categories';

/** The lookbook category a look goes under, picked from the cards on this page. */
function TagField({ value, tags }: { value: string; tags: string[] }) {
  const tr = useT();
  const [tag, setTag] = useState(value);
  return (
    <div className="afield" role="group" aria-label={tr('Category')}>
      <span className="alabel">{tr('Category')}<span className="aopt">{tr('Optional')}</span></span>
      <input type="hidden" name="tag" value={tag} />
      <div className="atags">
        {tags.map((x) => <button key={x} type="button" aria-pressed={same(x, tag)} onClick={() => setTag(same(x, tag) ? '' : x)}>{tr(x)}</button>)}
      </div>
      <span className="ahint">{tr('Missing one? Add it under Categories first.')}</span>
    </div>
  );
}

function GalleryFields({ g, tags, tag = '' }: { g?: GalleryItem; tags: string[]; tag?: string }) {
  return (
    <>
      <Field label="Title" required><TextInput name="title" defaultValue={g?.title ?? ''} required maxLength={LIMITS.lookTitle} placeholder="e.g. Soft balayage" /></Field>
      <Field label="Short line" optional><TextInput name="category" defaultValue={g?.category ?? ''} maxLength={LIMITS.lookLine} placeholder="e.g. Balayage, roots & full shades" /></Field>
      <TagField value={g?.tag ?? tag} tags={tags} />
      <ImageField name="image_url" label="Image" defaultValue={g?.image_url ?? ''} required />
      <VideoField name="video_url" label="Video" defaultValue={g?.video_url ?? ''} />
      <Switch name="is_active" label="Show on the website" defaultChecked={g?.is_active ?? true} />
    </>
  );
}

function AddButton({ tags, tag, variant = 'fab' }: { tags: string[]; tag?: string; variant?: 'fab' | 'soft' }) {
  return (
    <FormModal trigger={{ label: 'Add photo', icon: 'plus', variant }} title="New lookbook photo" icon="image"
      action={createGalleryItem} submitLabel="Add photo" pendingLabel="Adding…" okToast="Photo added.">
      <GalleryFields tags={tags} tag={tag} />
    </FormModal>
  );
}

/** Edit popup + Delete — one instance per item, shared by row and card views. */
function GalleryActions({ g, tags }: { g: GalleryItem; tags: string[] }) {
  const tr = useT();
  return (
    <>
      <FormModal trigger={{ label: 'Edit', icon: 'pen' }} title="Edit photo" subtitle={g.title} icon="image"
        action={updateGalleryItem}>
        <input type="hidden" name="id" value={g.id} />
        <GalleryFields g={g} tags={tags} />
      </FormModal>
      <DeleteForm action={deleteGalleryItem} id={g.id} iconOnly confirm={`${tr('Delete')} "${g.title}"? ${tr('Its uploaded photo and video are deleted too. To keep it, turn off "Show on the website" instead.')}`} />
    </>
  );
}

function EditRow({ g, tags }: { g: GalleryItem; tags: string[] }) {
  const tr = useT();
  return (
    <li className="arow">
      <DragHandle name={g.title} />
      <span className="arow__thumb"><CardImg src={g.image_url || '/images/pages/svc-hair.webp'} fallbackSrc="/images/pages/svc-hair.webp" /></span>
      <div className="arow__head">
        <span className="arow__name">{g.title}</span>
        <span className="arow__meta">{g.tag}{g.is_active ? '' : ` · ${tr('hidden')}`}</span>
      </div>
      <div className="arow__actions">
        <GalleryActions g={g} tags={tags} />
      </div>
    </li>
  );
}

function GalleryCard({ g, tags }: { g: GalleryItem; tags: string[] }) {
  return (
    <MediaCard
      media={{ src: g.image_url || '/images/pages/svc-hair.webp', fallbackSrc: '/images/pages/svc-hair.webp' }}
      title={g.title}
      meta={[g.tag, g.category].filter(Boolean).join(' · ')}
      badges={[...(g.video_url ? [{ label: 'Video' }] : []), ...(g.is_active ? [] : [{ label: 'Hidden', tone: 'hidden' as const }])]}
    >
      <GalleryActions g={g} tags={tags} />
    </MediaCard>
  );
}

/** The photos of one category, or of the whole lookbook. */
function Photos({ items, tags, tag }: { items: GalleryItem[]; tags: string[]; tag?: string }) {
  const [mode, setMode] = useViewMode('gallery');
  const chips: FilterChip<GalleryItem>[] = [
    { id: 'all', label: 'All', match: () => true },
    { id: 'active', label: 'Active', match: (g) => g.is_active },
    { id: 'hidden', label: 'Hidden', match: (g) => !g.is_active },
  ];
  return (
    <div className="acrud acrud--full">
        <ListToolbar
          items={items}
          placeholder="Search gallery…"
          searchText={(g) => `${g.title} ${g.tag} ${g.category}`}
          chips={chips}
          emptyLabel="No gallery items match your filters."
          right={<ViewToggle mode={mode} onChange={setMode} />}
          add={<AddButton tags={tags} tag={tag} />}
          empty={{ icon: 'image', title: 'No photos yet', text: 'Add the first photo to show it in the Lookbook.' }}
          render={(rows) =>
            mode === 'cards'
              ? <DragList items={rows} idOf={(g) => g.id} save={(ids) => saveOrder('gallery', ids)} className="mgrid">{(g) => <GalleryCard key={g.id} g={g} tags={tags} />}</DragList>
              : <DragList items={rows} idOf={(g) => g.id} save={(ids) => saveOrder('gallery', ids)} className="alist">{(g) => <EditRow key={g.id} g={g} tags={tags} />}</DragList>
          }
        />
    </div>
  );
}

/**
 * Photos admin, like Services: first the lookbook's categories as cards (add,
 * edit, move, remove); opening one shows its photos. `stored`: the saved
 * categories (site_content), if any.
 */
export function GalleryList({ items, stored }: { items: GalleryItem[]; stored?: unknown }) {
  const tr = useT();
  const [view, go] = useView(); // null, 'photos' or 'in:<category>'
  const categories = lookCategories(stored, items);
  const tags = categories.map((c) => c.name);
  const current = view?.startsWith('in:') ? categories.find((c) => c.name === view.slice(3)) : undefined;

  if (current || view === 'photos') {
    const looks = current ? looksOf(current.name, items) : items;
    return (
      <div className="acat-open acat-open--looks">
        <CategoryHero name={current ? tr(current.name) : tr('All photos')} image={looks[0]?.image_url} count={looks.length === 1 ? tr('1 look') : `${looks.length} ${tr('looks')}`}
          onBack={() => go(null)}
          mark={current ? <CategoryPicture c={current} looks={looks} /> : <Icon name="image" size={20} />}
          note={tr(current ? 'Customers see these when they press this button in the lookbook.' : 'Every photo in the lookbook, in the order customers see them.')} />
        <Photos key={current?.name} items={looks} tags={tags} tag={current?.name} />
      </div>
    );
  }
  return (
    <div className="acrud acrud--full">
      <div className="atool atool--bar atool--looks">
        <p className="acat-hint">{tr('Open a category to see and edit its photos. Customers see these as the buttons in the lookbook.')}</p>
        <button type="button" className="afm-soft" onClick={() => go('photos')}><Icon name="image" size={15} /><span>{tr('All photos')} ({items.length})</span></button>
        <AddButton tags={tags} variant="soft" />
        <AddLookCategory />
      </div>
      <LookCategories categories={categories} items={items} onOpen={(name) => go(`in:${name}`)} />
    </div>
  );
}
