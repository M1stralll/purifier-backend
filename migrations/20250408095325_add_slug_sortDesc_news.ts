import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('news', (table) => {
    table.string('slug').notNullable().defaultTo('');
    table.text('shortDescription').notNullable().defaultTo('');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('news', (table) => {
    table.dropColumn('slug');
    table.dropColumn('shortDescription');
  });
}
