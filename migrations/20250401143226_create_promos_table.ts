import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('promos', (table) => {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.string('slug').notNullable().unique();
    table.text('description').nullable();
    table.text('banner').nullable();
    table.timestamp('startDate').nullable();
    table.timestamp('endDate').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('promos');
}
