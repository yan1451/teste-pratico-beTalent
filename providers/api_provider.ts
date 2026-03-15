import { HttpContext } from '@adonisjs/core/http'
import { BaseSerializer } from '@adonisjs/core/transformers'

class ApiSerializer extends BaseSerializer<{
  Wrap: 'data'
  PaginationMetaData: Record<string, unknown>
}> {
  wrap: 'data' = 'data'

  definePaginationMetaData(metaData: unknown): Record<string, unknown> {
    if (!metaData || typeof metaData !== 'object') {
      return {}
    }
    return metaData as Record<string, unknown>
  }
}

const serializer = new ApiSerializer()
const serialize = serializer.serialize.bind(serializer) as ApiSerializer['serialize'] & {
  withoutWrapping: ApiSerializer['serializeWithoutWrapping']
}
serialize.withoutWrapping = serializer.serializeWithoutWrapping.bind(serializer)

HttpContext.instanceProperty('serialize', serialize)

declare module '@adonisjs/core/http' {
  export interface HttpContext {
    serialize: typeof serialize
  }
}
