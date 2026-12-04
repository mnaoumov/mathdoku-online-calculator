import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

const ASYNC_TIMEOUT_MS = 10_000;

// The default of 1 s is too short on a loaded machine
configure({ asyncUtilTimeout: ASYNC_TIMEOUT_MS });
