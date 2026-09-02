import * as allure from 'allure-js-commons';

export interface AllureMetadata {
  epic?: string;
  feature?: string;
  story?: string;
  owner?: string;
  severity?: 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';
}

export async function setMetadata(metadata: AllureMetadata) {
  if (metadata.epic) {
    await allure.epic(metadata.epic);
  }

  if (metadata.feature) {
    await allure.feature(metadata.feature);
  }

  if (metadata.story) {
    await allure.story(metadata.story);
  }

  if (metadata.owner) {
    await allure.owner(metadata.owner);
  }

  if (metadata.severity) {
    await allure.severity(metadata.severity);
  }
}