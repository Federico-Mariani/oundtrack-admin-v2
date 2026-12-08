import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DirectFileUpload } from '@app/core/uploads/direct-file-upload';
import { UploadFiles } from '@app/core/uploads/upload-files';
import { environment } from '@environments/environment';
import { Subject } from 'rxjs';
import { GameModeInfoUpload } from './game-mode-info-upload.service';

describe('Localized game-mode images', () => {
  const put = vi.fn();
  const url = environment.apiUrl + '/admin/game-modes/image-upload-url';
  beforeEach(() => {
    put.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        GameModeInfoUpload,
        { provide: DirectFileUpload, useValue: { put } },
      ],
    });
  });
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('sends signed headers and only returns the object key once upload completes', () => {
    const file = new File(['mock'], 'mode.webp', { type: 'image/webp' });
    const fileKey = TestBed.inject(UploadFiles).register(file);
    const progress = new Subject<number>();
    const next = vi.fn();
    const signed = 'https://storage.example.test/mode.webp?signature=temporary';
    put.mockReturnValue(progress);
    TestBed.inject(GameModeInfoUpload)
      .prepare([
        { language: 'en-EN', name: 'Quick', description: null, imageFileKey: fileKey },
        { language: 'it-IT', name: 'Rapida', description: null, clearImage: true },
      ])
      .subscribe(next);
    const presign = TestBed.inject(HttpTestingController).expectOne({ method: 'POST', url });
    expect(presign.request.body).toEqual({ contentType: 'image/webp' });
    const headers = { 'Content-Type': 'image/webp', 'If-None-Match': '*' };
    presign.flush({ data: { method: 'PUT', key: 'game-modes/new.webp', url: signed, headers } });
    expect(put).toHaveBeenCalledWith(signed, headers, file);
    progress.next(75);
    expect(next).not.toHaveBeenCalled();
    progress.next(100);
    expect(next).toHaveBeenCalledWith([
      { language: 'en-EN', name: 'Quick', description: null, image: 'game-modes/new.webp' },
      { language: 'it-IT', name: 'Rapida', description: null, image: null },
    ]);
  });

  it('rejects a missing local file before requesting or mutating anything', () => {
    const error = vi.fn();
    TestBed.inject(GameModeInfoUpload)
      .prepare([{ language: 'en-EN', name: 'Quick', description: null, imageFileKey: 'missing' }])
      .subscribe({ error });
    TestBed.inject(HttpTestingController).expectNone(url);
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ code: 'validation' }));
  });
});
