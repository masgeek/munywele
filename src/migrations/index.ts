import * as migration_20261221_151906_initial from './20261221_151906_initial';

export const migrations = [
  {
    up: migration_20261221_151906_initial.up,
    down: migration_20261221_151906_initial.down,
    name: '20261221_151906_initial'
  },
];
