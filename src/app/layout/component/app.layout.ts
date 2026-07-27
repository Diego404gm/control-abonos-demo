import { Component, Renderer2, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule, ActivatedRoute } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AppTopbar } from './topbar/topbar.component';
import { AppSidebar } from './app.sidebar';
import { AppFooter } from './app.footer';
import { LayoutService } from '../service/layout.service';

interface Breadcrumb {
    label: string;
    url: string;
}

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, AppTopbar, AppSidebar, RouterModule, AppFooter],
    template: `<div class="layout-wrapper" [ngClass]="containerClass">
    <app-topbar></app-topbar>
    <app-sidebar></app-sidebar>
    <div class="layout-main-container">
        <div class="layout-main">
            <nav class="breadcrumb-wrapper" *ngIf="breadcrumbs.length > 0">
                <ul class="p-breadcrumb p-component">
                    <ng-container *ngFor="let breadcrumb of breadcrumbs; let first = first; let last = last; let i = index">
                        <li class="p-breadcrumb-chevron pi pi-chevron-right" *ngIf="!first"></li>
                        <li [ngClass]="{'p-menuitem-link': true, 'clickable': !first && !last}">
                            <span 
                                class="p-menuitem-text" 
                                [ngClass]="{'active': last}"
                                (click)="!first && !last ? navigateTo(breadcrumb.url) : null"
                                [style.cursor]="!first && !last ? 'pointer' : 'default'">
                                {{ breadcrumb.label }}
                            </span>
                        </li>
                    </ng-container>
                </ul>
            </nav>
            
            <router-outlet></router-outlet>
        </div>
        <app-footer></app-footer>
    </div>
    <div class="layout-mask animate-fadein"></div>
</div>`,
    styles: [`
        .breadcrumb-wrapper {
        margin-bottom: 1rem;
    }

    .p-breadcrumb {
        background: transparent;
        border: 0 none;
        padding: 0.5rem 0;
        margin: 0;
    }

    .p-breadcrumb ul {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0;
    }

    .p-breadcrumb-home,
    .p-menuitem-link {
        display: inline-flex;
        align-items: center;
    }

    .p-menuitem-text {
        color: var(--text-color-secondary);
        font-size: 0.875rem;
        font-weight: 400;
        transition: color 0.2s;
    }

    .clickable .p-menuitem-text:hover {
        color: var(--primary-color);
        text-decoration: underline;
    }

    .p-menuitem-text.active {
        color: var(--text-color);
        font-weight: 600;
    }

    .p-breadcrumb-chevron {
        margin: 0 0.5rem;
        color: var(--text-color-secondary);
        font-size: 0.625rem;
    }
    `]
})
export class AppLayout {

    breadcrumbs: Breadcrumb[] = [];
    overlayMenuOpenSubscription: Subscription;
    menuOutsideClickListener: any;

    @ViewChild(AppSidebar) appSidebar!: AppSidebar;
    @ViewChild(AppTopbar) appTopBar!: AppTopbar;

    constructor(
        public layoutService: LayoutService,
        public renderer: Renderer2,
        public router: Router,
        private activatedRoute: ActivatedRoute
    ) {
        this.overlayMenuOpenSubscription = this.layoutService.overlayOpen$.subscribe(() => {
            if (!this.menuOutsideClickListener) {
                this.menuOutsideClickListener = this.renderer.listen('document', 'click', (event) => {
                    if (this.isOutsideClicked(event)) {
                        this.hideMenu();
                    }
                });
            }

            if (this.layoutService.layoutState().staticMenuMobileActive) {
                this.blockBodyScroll();
            }
        });

        this.router.events
            .pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe(() => {
                this.breadcrumbs = this.createBreadcrumbs(this.activatedRoute.root);
                this.hideMenu();
            });
    }

    createBreadcrumbs(route: ActivatedRoute, url: string = '', breadcrumbs: Breadcrumb[] = []): Breadcrumb[] {
        const children: ActivatedRoute[] = route.children;

        if (children.length === 0) {
            return breadcrumbs;
        }

        for (const child of children) {
            const routeURL: string = child.snapshot.url.map(segment => segment.path).join('/');

            if (routeURL !== '') {
                url += `/${routeURL}`;
            }

            const label = child.snapshot.data['breadcrumb'];

            if (label && (routeURL !== '' || breadcrumbs.length === 0)) {
                breadcrumbs.push({ label, url });
            }

            return this.createBreadcrumbs(child, url, breadcrumbs);
        }

        return breadcrumbs;
    }


    navigateTo(url: string): void {
        this.router.navigate([url]);
    }

    isOutsideClicked(event: MouseEvent) {
        const sidebarEl = document.querySelector('.layout-sidebar');
        const topbarEl = document.querySelector('.layout-menu-button');
        const eventTarget = event.target as Node;

        return !(sidebarEl?.isSameNode(eventTarget) || sidebarEl?.contains(eventTarget) || topbarEl?.isSameNode(eventTarget) || topbarEl?.contains(eventTarget));
    }

    hideMenu() {
        this.layoutService.layoutState.update((prev) => ({ ...prev, overlayMenuActive: false, staticMenuMobileActive: false, menuHoverActive: false }));
        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
            this.menuOutsideClickListener = null;
        }
        this.unblockBodyScroll();
    }

    blockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.add('blocked-scroll');
        } else {
            document.body.className += ' blocked-scroll';
        }
    }

    unblockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.remove('blocked-scroll');
        } else {
            document.body.className = document.body.className.replace(new RegExp('(^|\\b)' + 'blocked-scroll'.split(' ').join('|') + '(\\b|$)', 'gi'), ' ');
        }
    }

    get containerClass() {
        return {
            'layout-overlay': this.layoutService.layoutConfig().menuMode === 'overlay',
            'layout-static': this.layoutService.layoutConfig().menuMode === 'static',
            'layout-static-inactive': this.layoutService.layoutState().staticMenuDesktopInactive && this.layoutService.layoutConfig().menuMode === 'static',
            'layout-overlay-active': this.layoutService.layoutState().overlayMenuActive,
            'layout-mobile-active': this.layoutService.layoutState().staticMenuMobileActive
        };
    }

    ngOnInit() {
        this.breadcrumbs = this.createBreadcrumbs(this.activatedRoute.root);
    }

    ngOnDestroy() {
        if (this.overlayMenuOpenSubscription) {
            this.overlayMenuOpenSubscription.unsubscribe();
        }

        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
        }
    }
}