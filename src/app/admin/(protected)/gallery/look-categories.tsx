'use client';
import { DeleteForm, Field, TextInput } from '@/components/admin/form-kit';
import { CategoryCard } from '@/components/admin/category-card';
import { DragList } from '@/components/admin/drag-list';
import { FormModal } from '@/components/admin/form-modal';
import { ImageField } from '@/components/admin/image-field';
import { CardImg } from '@/components/admin/media-card';
import { useT } from '@/lib/i18n/locale-context';
import { isPeople, looksOf, type LookCategory } from '@/lib/look-categories';
import type { GalleryItem } from '@/lib/supabase/types';
import { deleteLookCategory, saveLookCategory, saveLookOrder } from './category-actions';

function Fields({ c }: { c?: LookCategory }) {
  const fixed = !!c && isPeople(c.name);
  return (
    <>
      {c && <input type="hidden" name="was" value={c.name} />}
      {fixed ? null : <Field label="Name" required><TextInput name="name" defaultValue={c?.name ?? ''} required maxLength={24} placeholder="e.g. Nails" /></Field>}
      <ImageField name="image_url" label="Button picture" defaultValue={c?.image_url ?? ''} />
    </>
  );
}

/** A category's own picture, or its first look's. */
export function CategoryPicture({ c, looks }: { c: LookCategory; looks: GalleryItem[] }) {
  return <CardImg src={c.image_url || looks[0]?.image_url || '/images/pages/svc-hair.webp'} fallbackSrc="/images/pages/svc-hair.webp" className="lcat__pic" />;
}

/** The lookbook's categories as big cards, each with its own popups; opening one shows its photos. */
export function LookCategories({ categories, items, onOpen }: { categories: LookCategory[]; items: GalleryItem[]; onOpen: (name: string) => void }) {
  const tr = useT();
  return (
    <DragList items={categories} idOf={(c) => c.name} save={saveLookOrder} className="acat-grid acat-grid--looks">
      {(c) => {
        const looks = looksOf(c.name, items);
        return (
          <CategoryCard key={c.name} name={tr(c.name)} image={looks[0]?.image_url || c.image_url} mark={<CategoryPicture c={c} looks={looks} />}
            count={looks.length === 1 ? tr('1 look') : `${looks.length} ${tr('looks')}`} flag={looks.some((g) => g.is_active) ? undefined : 'Not on the site yet'}
            openLabel="Open photos" onOpen={() => onOpen(c.name)}>
            <FormModal trigger={{ label: `${tr('Edit')} ${tr(c.name)}`, icon: 'pen', variant: 'icon' }} title="Edit category" subtitle={c.name} icon="grid" action={saveLookCategory}>
              <Fields c={c} />
            </FormModal>
            {!isPeople(c.name) && (
              <DeleteForm action={deleteLookCategory} id={c.name} iconOnly
                confirm={`${tr('Delete')} "${tr(c.name)}"? ${tr('Its looks stay in the lookbook, without a category.')}`} />
            )}
          </CategoryCard>
        );
      }}
    </DragList>
  );
}

export function AddLookCategory() {
  return (
    <FormModal trigger={{ label: 'Add category', icon: 'plus', variant: 'fab' }} title="New lookbook category" icon="grid" action={saveLookCategory}
      submitLabel="Add category" pendingLabel="Adding…" okToast="Category added.">
      <Fields />
    </FormModal>
  );
}
