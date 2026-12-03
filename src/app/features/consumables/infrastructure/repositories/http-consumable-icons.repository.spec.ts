import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { DirectFileUpload } from '@app/core/uploads/direct-file-upload';
import { UploadFiles } from '@app/core/uploads/upload-files';
import { environment } from '@environments/environment';
import { IconUploadPhase } from '../../application/workflows/icon-upload.phase';
import { consumableFixture } from '../../testing/catalog.fixtures';
import { HttpConsumableIconsRepository } from './http-consumable-icons.repository';
describe('Consumable icon lifecycle', () => {
  const id = consumableFixture().id,
    base = environment.apiUrl + '/admin/consumables/' + id + '/icon/uploads';
  let http: HttpTestingController, repo: HttpConsumableIconsRepository;
  const put = vi.fn<DirectFileUpload['put']>();
  beforeEach(() => {
    put.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        HttpConsumableIconsRepository,
        { provide: DirectFileUpload, useValue: { put } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    repo = TestBed.inject(HttpConsumableIconsRepository);
  });
  afterEach(() => {
    http.verify();
  });
  it('preserves every signed header and confirms only once the storage request completes', () => {
    const transfer = new Subject<number>();
    put.mockReturnValue(transfer);
    const file = new File(['webp-bytes'], 'item.webp', { type: 'image/webp' }),
      fileKey = TestBed.inject(UploadFiles).register(file),
      events = vi.fn();
    repo.upload({ id, fileKey }).subscribe(events);
    const init = http.expectOne({ method: 'POST', url: base });
    expect(init.request.body).toEqual({ contentType: file.type, size: file.size });
    const headers = { 'Content-Type': file.type, 'If-None-Match': '*' };
    init.flush({
      data: {
        url: 'https://storage.example/file',
        method: 'PUT',
        headers,
        uploadId: 'intent',
        expiresInSeconds: 300,
      },
    });
    expect(put).toHaveBeenCalledWith('https://storage.example/file', headers, file);
    transfer.next(47);
    expect(events).toHaveBeenLastCalledWith({
      phase: IconUploadPhase.Uploading,
      percent: 47,
      confirmationId: null,
    });
    http.expectNone(base + '/intent/confirm');
    transfer.next(100);
    transfer.complete();
    expect(events).toHaveBeenLastCalledWith({
      phase: IconUploadPhase.Confirming,
      percent: 100,
      confirmationId: 'intent',
    });
    http
      .expectOne({ method: 'POST', url: base + '/intent/confirm' })
      .flush({ data: { ...consumableFixture(), translations: [] } });
    expect(events).toHaveBeenLastCalledWith(expect.objectContaining({ id }));
  });
  it('replays confirmation only after an uncertain result and exposes expiry', () => {
    const error = vi.fn();
    repo.upload({ id, fileKey: 'file', confirmationId: 'intent' }).subscribe({ error });
    http.expectNone(base);
    expect(put).not.toHaveBeenCalled();
    http.expectOne(base + '/intent/confirm').flush({}, { status: 410, statusText: 'Gone' });
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ status: 410 }));
  });
  it('rejects invalid files and refuses unsupported signed methods', () => {
    const store = TestBed.inject(UploadFiles),
      error = vi.fn();
    repo
      .upload({
        id,
        fileKey: store.register(new File(['hello'], 'wrong.jpg', { type: 'image/jpeg' })),
      })
      .subscribe({ error });
    http.expectNone(base);
    expect(error).toHaveBeenCalledWith({ code: 'validation' });
    repo
      .upload({ id, fileKey: store.register(new File(['x'], 'icon.png', { type: 'image/png' })) })
      .subscribe({ error });
    http.expectOne(base).flush({ data: { method: 'POST' } });
    expect(put).not.toHaveBeenCalled();
  });
});
