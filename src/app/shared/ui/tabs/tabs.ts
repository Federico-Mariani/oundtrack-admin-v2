import { ChangeDetectionStrategy, Component, contentChildren, input, model } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { HlmTabs, HlmTabsContent, HlmTabsList, HlmTabsTrigger } from '@spartan-ng/helm/tabs';
import { NgIcon } from '@ng-icons/core';
import { TabContent } from './tab-content';

@Component({
  selector: 'app-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabs, HlmTabsList, HlmTabsTrigger, HlmTabsContent, NgTemplateOutlet, NgIcon],
  templateUrl: './tabs.html',
})
export class Tabs {
  readonly value = model.required<string>();
  readonly label = input.required<string>();
  readonly comfortable = input(false);
  readonly separatePanels = input(false);
  protected readonly tabs = contentChildren(TabContent);
}
