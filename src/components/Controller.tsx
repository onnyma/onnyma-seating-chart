'use client';
import { useEffect } from 'react';
import { mount } from '../browser/controller';
export function Controller() {
  useEffect(() => mount(), []);
  return null;
}
