import { Body, Controller, Get, Inject, Put } from "@nestjs/common";

import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { SettingsService } from "./settings.service.js";
import { updateEnvSettingsSchema, type UpdateEnvSettingsInput } from "./settings.schemas.js";

@Controller("api/settings")
export class SettingsController {
  constructor(
    @Inject(SettingsService) private readonly settingsService: SettingsService,
  ) {}

  @Get("env")
  getEnvSettings() {
    return this.settingsService.getEnvSettings();
  }

  @Put("env")
  updateEnvSettings(
    @Body(new ZodValidationPipe(updateEnvSettingsSchema))
    body: UpdateEnvSettingsInput,
  ) {
    return this.settingsService.updateEnvSettings(body.values);
  }
}
