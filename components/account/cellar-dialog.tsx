"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import { removeCellarEntry, saveCellarEntry } from "@/app/account/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  BOTTLE_SIZES,
  MAX_NOTE_LENGTH,
  MAX_QUANTITY,
  MAX_TEXT_LENGTH,
  MIN_VINTAGE,
  vintageOf,
  type CellarItem,
} from "@/lib/cellar"
import { useSaved } from "@/store/saved-store"
import { toast } from "sonner"

type Props = {
  wine: { id: number; name?: string | null; year?: string | null }
  /** The entry being edited; leave out to add the wine. */
  entry?: CellarItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Form to add a wine to the cellar or change the entry already there. */
export function CellarDialog({ wine, entry, open, onOpenChange }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const finish = (message: string) => {
    toast.success(message, { description: wine.name ?? undefined })
    onOpenChange(false)
  }

  const act = async (work: () => Promise<void>) => {
    setError(null)
    setPending(true)
    try {
      await work()
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message
          ? caught.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setPending(false)
    }
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    void act(async () => {
      const result = await saveCellarEntry(wine.id, {
        quantity: form.get("quantity"),
        bottle_size: form.get("bottle_size"),
        vintage: form.get("vintage"),
        purchase_price: form.get("purchase_price"),
        purchase_date: form.get("purchase_date"),
        purchase_place: form.get("purchase_place"),
        location: form.get("location"),
        tags: form.get("tags"),
        note: form.get("note"),
      })
      if (!result.ok) throw new Error(result.error)
      useSaved.getState().setCellarEntry(result.entry)
      finish(entry ? "Cellar updated" : "Added to your cellar")
    })
  }

  const remove = () =>
    void act(async () => {
      const result = await removeCellarEntry(wine.id)
      if (!result.ok) throw new Error(result.error)
      useSaved.getState().removeCellarEntry(wine.id)
      finish("Removed from your cellar")
    })

  const field = "flex flex-col gap-1.5 text-sm font-medium"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {entry ? "Edit cellar entry" : "Add to cellar"}
          </DialogTitle>
          <DialogDescription>{wine.name}</DialogDescription>
        </DialogHeader>
        {/* Keyed so the fields start from the entry each time it changes. */}
        <form
          key={entry ? JSON.stringify(entry) : "new"}
          onSubmit={onSubmit}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <label className={field}>
              Bottles
              <Input
                name="quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_QUANTITY}
                step={1}
                defaultValue={entry?.quantity ?? 1}
                required
              />
            </label>
            <label className={field}>
              Size
              <select
                name="bottle_size"
                defaultValue={entry?.bottle_size ?? ""}
                className="h-8 w-full rounded-lg border border-input bg-transparent px-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
              >
                <option value="">Not set</option>
                {BOTTLE_SIZES.map((size) => (
                  <option key={size.value} value={size.value}>
                    {size.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={field}>
              Vintage
              <Input
                name="vintage"
                type="number"
                inputMode="numeric"
                min={MIN_VINTAGE}
                max={new Date().getFullYear() + 1}
                step={1}
                placeholder="Year"
                // A new entry starts from the wine's own year.
                defaultValue={
                  (entry ? entry.vintage : vintageOf(wine.year)) ?? ""
                }
              />
            </label>
            <label className={field}>
              Price per bottle (€)
              <Input
                name="purchase_price"
                inputMode="decimal"
                placeholder="24.50"
                defaultValue={entry?.purchase_price ?? ""}
              />
            </label>
            <label className={field}>
              Purchase date
              <Input
                name="purchase_date"
                type="date"
                defaultValue={entry?.purchase_date ?? ""}
              />
            </label>
            <label className={field}>
              Purchase place
              <Input
                name="purchase_place"
                maxLength={MAX_TEXT_LENGTH}
                placeholder="Shop or winery"
                defaultValue={entry?.purchase_place ?? ""}
              />
            </label>
            <label className={field}>
              Cellar location
              <Input
                name="location"
                maxLength={MAX_TEXT_LENGTH}
                placeholder="Cellar, rack or shelf"
                defaultValue={entry?.location ?? ""}
              />
            </label>
            <label className={field}>
              Tags
              <Input
                name="tags"
                placeholder="gift, to age"
                defaultValue={entry?.tags.join(", ") ?? ""}
              />
            </label>
          </div>
          <p className="-mt-2 text-xs text-muted-foreground">
            Only the number of bottles is required. Separate tags with commas.
          </p>
          <label className={field}>
            Note
            <Textarea
              name="note"
              rows={2}
              maxLength={MAX_NOTE_LENGTH}
              placeholder="When to open it, who it is for…"
              defaultValue={entry?.note ?? ""}
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            {entry && (
              <Button
                type="button"
                variant="destructive"
                onClick={remove}
                disabled={pending}
                className="sm:mr-auto"
              >
                Remove from cellar
              </Button>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : entry ? "Save changes" : "Add to cellar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Wraps a button that opens the dialog; used where the entry is known. */
export function CellarDialogButton({
  wine,
  entry,
  children,
}: Pick<Props, "wine" | "entry"> & {
  children: (open: () => void) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      {children(() => setOpen(true))}
      <CellarDialog
        wine={wine}
        entry={entry}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
