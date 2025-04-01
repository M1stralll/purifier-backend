import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('promos', (table) => {
    table.string('shortDescription').nullable();
    table.text('additionalInfo').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('promos', (table) => {
    table.dropColumn('shortDescription');
    table.dropColumn('additionalInfo');
  });
}
