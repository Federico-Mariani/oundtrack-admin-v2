import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { lucidePackage } from '@ng-icons/lucide';
import { CatalogWorkspace } from './catalog-workspace';

@Component({
  imports: [CatalogWorkspace],
  providers: [provideIcons({ lucidePackage })],
  template: `
    <app-catalog-workspace title="Catalog" description="Catalog description" icon="lucidePackage">
      <button catalogAction type="button">Create</button>
      <section aria-label="Records">Table contents</section>
    </app-catalog-workspace>
  `,
})
class CatalogWorkspaceFixture {}

describe(CatalogWorkspace.name, () => {
  it('keeps the catalog heading and its action separate from the results', async () => {
    const fixture = TestBed.createComponent(CatalogWorkspaceFixture);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const workspace = root.querySelector('app-catalog-workspace');
    const header = workspace?.querySelector('app-page-header');
    expect(header?.querySelector('h1')?.textContent).toBe('Catalog');
    expect(header?.querySelector('button')?.textContent).toBe('Create');
    expect(workspace?.querySelector('section[aria-label="Records"]')?.previousElementSibling).toBe(
      header,
    );
  });
});
