import * as migration_20261221_151906_initial from './20261221_151906_initial';
import * as migration_20261221_152951_subscribers_and_archive from './20261221_152951_subscribers_and_archive';

export const migrations = [
  {
    up: migration_20261221_151906_initial.up,
    down: migration_20261221_151906_initial.down,
    name: '20261221_151906_initial',
  },
  {
    up: migration_20261221_152951_subscribers_and_archive.up,
    down: migration_20261221_152951_subscribers_and_archive.down,
    name: '20261221_152951_subscribers_and_archive'
  },
];
