export interface ISharedRepository<TEntity, TId = string> {
  findById(id: TId): Promise<TEntity | null>;
  create(entity: TEntity): Promise<TEntity>;
}
