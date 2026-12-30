import { Pipe, PipeTransform } from '@angular/core';

const day = new Intl.DateTimeFormat('de-CH', { timeZone: 'Europe/Zurich', dateStyle: 'medium' });
const time = new Intl.DateTimeFormat('de-CH', { timeZone: 'Europe/Zurich', dateStyle: 'medium', timeStyle: 'short' });

@Pipe({ name: 'swissDate' })
export class SwissDatePipe implements PipeTransform {
  transform(value: string, withTime = false): string {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? (withTime ? time : day).format(date) : '';
  }
}
