import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { HttpUsersSupportRepository } from './http-users-support.repository';
describe('Player purchase refunds', () => {
  const base = environment.apiUrl + '/admin',
    actorId = 'admin',
    orderId = '7df9e116-329e-46ae-8784-86cde1782517',
    refund = base + '/consumables/purchases/' + orderId + '/refund';
  let http: HttpTestingController, repo: HttpUsersSupportRepository;
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), HttpUsersSupportRepository],
    });
    http = TestBed.inject(HttpTestingController);
    repo = TestBed.inject(HttpUsersSupportRepository);
  });
  afterEach(() => {
    http.verify();
    sessionStorage.clear();
    vi.restoreAllMocks();
  });
  it('reuses the same UUID after a lost response and returns the original receipt totals', () => {
    const next = vi.fn(),
      error = vi.fn();
    repo.refund({ orderId, actorId }).subscribe({ error });
    const first = http.expectOne({ method: 'POST', url: refund });
    expect(first.request.body).toHaveProperty(
      'idempotencyKey',
      expect.stringMatching(/^[\da-f-]{14}4[\da-f-]{21}$/),
    );
    first.error(new ProgressEvent('error'));
    repo.refund({ orderId, actorId }).subscribe(next);
    const retry = http.expectOne(refund);
    expect(retry.request.body).toEqual(first.request.body);
    const receipt = {
      orderId: 'refund',
      originalOrderId: orderId,
      quantity: 2,
      unitPrice: 50,
      total: 100,
      balanceAfter: 1000,
      createdAt: 23,
      item: { code: 'shield', version: 2 },
    };
    retry.flush({ data: receipt });
    expect(next).toHaveBeenCalledWith(receipt);
  });
  it('never sends a refund if the retry key cannot be saved', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    const error = vi.fn();
    repo.refund({ actorId, orderId }).subscribe({ error });
    http.expectNone(refund);
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ fieldErrors: { idempotencyKey: [] } }),
    );
  });
});
