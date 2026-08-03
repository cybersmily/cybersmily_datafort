import { ModSectionRoutingModule } from './modsection-routing.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ArticleComponent } from './article/article.component';
import { CommonUiModule } from '@app/shared/modules/common-ui/common-ui.module';

@NgModule({
  imports: [
    CommonModule,
    CommonUiModule,
    ModSectionRoutingModule
  ],
  declarations: [ArticleComponent]
})
export class ModSectionModule { }
