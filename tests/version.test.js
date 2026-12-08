import { afterEach, expect, vi, test } from 'vitest';
import axios from 'axios';
import { getPrompt, handleEvents, removePrompt } from '../app/index.js';
import { COMMAND_SYS_VERSION } from '../app/commands/index.js';
import { t } from '../locales/index.js';
import { getVersion } from '../utils/index.js';
import { createEvents, MOCK_USER_01, TIMEOUT } from './utils.js';

afterEach(() => {
  vi.restoreAllMocks();
  removePrompt(MOCK_USER_01);
});

test.each([true, false])('COMMAND_SYS_VERSION (is latest: %s)', async (isLatest) => {
  const current = getVersion();
  const latest = isLatest ? current : '999.0.0';
  vi.spyOn(axios, 'get').mockResolvedValue({ data: { version: latest } });

  const results = await handleEvents(createEvents([COMMAND_SYS_VERSION.text]));
  const replies = results.map(({ messages }) => messages.map(({ text }) => text));
  const expected = [t('__COMMAND_SYS_VERSION_REPLY')(current, isLatest)];
  if (!isLatest) expected.push(t('__MESSAGE_NEW_VERSION_AVAILABLE')(latest));

  expect(getPrompt(MOCK_USER_01).sentences.length).toEqual(2);
  expect(replies).toEqual([expected]);
}, TIMEOUT);
