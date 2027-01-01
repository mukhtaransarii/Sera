import { request } from '@/lib/api/request'
import type { Tag } from '@/lib/types/types'

export const createTagApi = (name: string, color: string) => request('/api/tag/createTag', 'POST', { name, color })

export const updateTagApi = ({ _id, name, color }: Tag) => request(`/api/tag/${_id}/update`, 'PATCH', { name, color })

export const deleteTagApi = (tagId: string) => request(`/api/tag/${tagId}/delete`, 'DELETE')
