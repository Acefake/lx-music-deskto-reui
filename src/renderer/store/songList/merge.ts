import type { ListInfoItem, ListInfo, TagInfo, SortInfo } from './state'

type TagIds = Map<string, Map<LX.OnlineSource, string>>
type Loader = (page: number) => Promise<Pick<ListInfo, 'list' | 'limit' | 'total'>>

export const mergeTags = (catalogs: TagInfo[], hotName: string) => {
  const ids: TagIds = new Map()
  const groups = new Map<string, Array<{ id: string, name: string }>>()
  for (const catalog of catalogs) {
    for (const group of [{ name: hotName, list: catalog.hotTag }, ...catalog.tags ?? []]) {
      for (const tag of group.list ?? []) {
        const name = tag.name?.trim()
        if (!name || tag.id == null) continue
        if (!ids.has(name)) {
          ids.set(name, new Map())
          if (!groups.has(group.name)) groups.set(group.name, [])
          groups.get(group.name)!.push({ id: name, name })
        }
        const bySource = ids.get(name)!
        if (!bySource.has(catalog.source)) bySource.set(catalog.source, tag.id)
      }
    }
  }
  return { ids, groups: Array.from(groups, ([name, list]) => ({ name, list })) }
}

// These SDKs use a category endpoint that ignores the sort parameter.
export const supportsSort = (source: LX.OnlineSource, tag: string) => !tag || !['kw', 'tx', 'mg'].includes(source)

export const selectSources = (
  sources: LX.OnlineSource[], sorts: Partial<Record<LX.OnlineSource, SortInfo[]>>,
  ids: TagIds, tag: string, sort: string,
) => sources.flatMap(source => {
  if (sort != 'all' && !supportsSort(source, tag)) return []
  const tagId = tag ? ids.get(tag)?.get(source) : ''
  const options = sorts[source] ?? []
  const option = sort == 'all' ? options[0] : options.find(item => item.name == sort)
  return tagId == null || !option ? [] : [{ source, tagId, sortId: option.id }]
})

const normalize = (value?: string) => value?.trim().replace(/\s+/g, ' ').toLowerCase()
const limit = 30

export const createPager = (loaders: Loader[]) => {
  const feeds = loaders.map(load => ({
    load, next: 1, remaining: 0, done: false, queue: [] as ListInfoItem[], pages: new Set<string>(),
  }))
  const items: ListInfoItem[] = []
  const seen = new Set<string>()
  const firstSource = new Map<string, LX.OnlineSource>()

  const refill = async(feed: typeof feeds[number]) => {
    try {
      const data = await feed.load(feed.next)
      const signature = JSON.stringify(data.list.map(item => item.id))
      if (!data.list.length || feed.pages.has(signature)) {
        feed.done = true
      } else {
        feed.pages.add(signature)
        feed.queue = [...data.list]
        const size = Number(data.limit) || data.list.length
        feed.remaining = Number(data.total) > 0 ? Math.max(0, Number(data.total) - feed.next * size) : data.list.length >= size ? size : 0
        feed.done = !feed.remaining
        feed.next++
      }
      return true
    } catch {
      feed.done = true
      return false
    }
  }

  // Consume complete rounds so page boundaries never reset the source order.
  return async(page: number, current = () => true) => {
    while (items.length < page * limit && current()) {
      const pending = feeds.filter(feed => !feed.done && !feed.queue.length)
      const results = pending.length ? await Promise.all(pending.map(refill)) : []
      if (!feeds.some(feed => feed.queue.length)) {
        const failed = !feeds.length || (results.length && !results.some(Boolean))
        if (failed && items.length <= (page - 1) * limit) throw new Error('No playlist source available')
        break
      }
      for (const feed of feeds) {
        const item = feed.queue.shift()
        if (!item) continue
        const id = item.source + ':' + item.id
        const name = normalize(item.name)
        const author = normalize(item.author)
        if (seen.has(id)) continue
        seen.add(id)
        if (name && author) {
          const key = JSON.stringify([name, author])
          if (firstSource.has(key) && firstSource.get(key) != item.source) continue
          firstSource.set(key, item.source)
        }
        items.push(item)
      }
    }
    const total = feeds.reduce((sum, feed) => sum + feed.queue.length + (feed.done ? 0 : feed.remaining), items.length)
    page = Math.min(page, Math.max(1, Math.ceil(items.length / limit)))
    return { list: items.slice((page - 1) * limit, page * limit), total, page, limit }
  }
}
