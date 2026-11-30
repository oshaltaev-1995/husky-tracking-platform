import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { provideRouter, Route, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../../app.routes';
import { SeoService } from './seo.service';

describe('SeoService production origin', () => {
  afterEach(() => {
    delete (window as Window & { __HT_CONFIG__?: unknown }).__HT_CONFIG__;
    document.querySelector('#ht-product-schema')?.remove();
    document.querySelector('link[rel="canonical"]')?.remove();
  });

  it('uses runtime PUBLIC_BASE_URL instead of a build-time localhost value', () => {
    (window as Window & { __HT_CONFIG__?: { publicBaseUrl: string } }).__HT_CONFIG__ = {
      publicBaseUrl: 'https://huskytracking.com/',
    };
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const service = TestBed.inject(SeoService);

    expect(service['publicSiteUrl']()).toBe('https://huskytracking.com');
    service['updateStructuredData'](service['publicSiteUrl']());
    const schema = document.querySelector<HTMLScriptElement>('#ht-product-schema');
    expect(schema?.textContent).toContain('"url":"https://huskytracking.com/"');
    expect(schema?.textContent).toContain('"applicationCategory":"BusinessApplication"');
    expect(schema?.textContent).toContain('professional sled-dog kennels and safari teams');
    expect(schema?.textContent).not.toContain('"offers"');
  });

  it('publishes the complete versioned social preview metadata', () => {
    (window as Window & { __HT_CONFIG__?: { publicBaseUrl: string } }).__HT_CONFIG__ = {
      publicBaseUrl: 'https://huskytracking.com/',
    };
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const service = TestBed.inject(SeoService);
    service['update']();

    const imageUrl =
      'https://huskytracking.com/assets/husky-tracking-social-preview-v1.jpg';
    expect(document.querySelector('meta[property="og:site_name"]')?.getAttribute('content')).toBe(
      'Husky Tracking',
    );
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      imageUrl,
    );
    expect(
      document.querySelector('meta[property="og:image:secure_url"]')?.getAttribute('content'),
    ).toBe(imageUrl);
    expect(document.querySelector('meta[property="og:image:type"]')?.getAttribute('content')).toBe(
      'image/jpeg',
    );
    expect(document.querySelector('meta[property="og:image:width"]')?.getAttribute('content')).toBe(
      '1200',
    );
    expect(document.querySelector('meta[property="og:image:height"]')?.getAttribute('content')).toBe(
      '630',
    );
    expect(document.querySelector('meta[property="og:image:alt"]')?.getAttribute('content')).toContain(
      'fictional sled dog',
    );
    expect(document.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe(
      'summary_large_image',
    );
    expect(document.querySelector('meta[name="twitter:image"]')?.getAttribute('content')).toBe(
      imageUrl,
    );
    expect(document.querySelector('meta[name="twitter:image:alt"]')?.getAttribute('content')).toContain(
      'operational kennel snapshot',
    );
  });
});

@Component({ template: '<main>SEO route test</main>' })
class SeoRouteComponent {}

describe('SeoService canonical lifecycle', () => {
  // Use the application's real public metadata without loading pages or API services.
  const publicRoutes = routes.find((route) => route.path === '')!.children!;
  const publicPaths = ['', 'features', 'about', 'contact', 'privacy'];
  const testRoutes: Route[] = publicRoutes.map(({ path, pathMatch, title, data }) => ({
    path, pathMatch, title, data, component: SeoRouteComponent,
  }));

  beforeEach(() => {
    document.querySelectorAll('link[rel="canonical"]').forEach((link) => link.remove());
    (window as Window & { __HT_CONFIG__?: { publicBaseUrl: string } }).__HT_CONFIG__ = {
      publicBaseUrl: 'https://huskytracking.com/',
    };
    TestBed.configureTestingModule({ providers: [provideRouter(testRoutes)] });
  });

  afterEach(() => {
    delete (window as Window & { __HT_CONFIG__?: unknown }).__HT_CONFIG__;
    document.querySelector('#ht-product-schema')?.remove();
    document.querySelectorAll('link[rel="canonical"]').forEach((link) => link.remove());
  });

  function expectPublicMetadata(path: string): HTMLLinkElement {
    const canonical = document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
    const route = publicRoutes.find((route) => route.path === path)!;
    expect(canonical.length).toBe(1);
    expect(canonical[0].href).toBe(`https://huskytracking.com/${path}`);
    expect(document.title).toBe(route.title as string);
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      route.data!['description'],
    );
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index,follow');
    return canonical[0];
  }

  for (const path of publicPaths) {
    it(`creates one canonical for direct /${path} without a shell canonical`, async () => {
      expect(document.querySelector('link[rel="canonical"]')).toBeNull();
      TestBed.inject(SeoService).start();
      await RouterTestingHarness.create(`/${path}?campaign=test#section`);
      expectPublicMetadata(path);
    });
  }

  it('updates the same canonical after repeated Angular navigation and repeated start', async () => {
    const service = TestBed.inject(SeoService);
    service.start();
    const harness = await RouterTestingHarness.create('/');
    const original = expectPublicMetadata('');
    service.start();

    for (const path of ['features', 'about', 'privacy', 'contact', '', 'features', 'privacy', '']) {
      await harness.navigateByUrl(`/${path}?source=demo#heading`);
      expect(expectPublicMetadata(path)).toBe(original);
    }
  });

  it('keeps unknown and demo routes noindex and restores public metadata on return', async () => {
    TestBed.inject(SeoService).start();
    const harness = await RouterTestingHarness.create('/features');
    const original = expectPublicMetadata('features');
    for (const path of ['/definitely-not-a-real-route', '/about/not-real', '/demo/not-real']) {
      await harness.navigateByUrl(path);
      expect(TestBed.inject(Router).url).toBe(path);
      expect(document.querySelectorAll('link[rel="canonical"]').length).toBe(1);
      expect(original.href).toBe('https://huskytracking.com/');
      expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex,follow');
    }
    await harness.navigateByUrl('/about');
    expect(expectPublicMetadata('about')).toBe(original);
  });
});
