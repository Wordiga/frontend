"use client";

import { type ChangeEvent, useState } from "react";

import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { Separator } from "@/shared/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

import { AGE_GROUP_OPTIONS, GENDER_RATIO_OPTIONS } from "../model/options";
import type { GenderRatio } from "../model/types";
import {
  MIN_PEOPLE_COUNT,
  useWorkshopSearchStore,
} from "../model/workshop-search-store";

const MAX_DISPLAY_PEOPLE_COUNT = 50;

function formatPeopleCount(count: number) {
  return count > MAX_DISPLAY_PEOPLE_COUNT
    ? `${MAX_DISPLAY_PEOPLE_COUNT}+`
    : `${count}`;
}

export function PeopleSelectPanel() {
  const peopleCount = useWorkshopSearchStore((state) => state.peopleCount);
  const ageGroups = useWorkshopSearchStore((state) => state.ageGroups);
  const genderRatio = useWorkshopSearchStore((state) => state.genderRatio);
  const setPeopleCount = useWorkshopSearchStore(
    (state) => state.setPeopleCount,
  );
  const setAgeGroups = useWorkshopSearchStore((state) => state.setAgeGroups);
  const setGenderRatio = useWorkshopSearchStore(
    (state) => state.setGenderRatio,
  );

  const [inputValue, setInputValue] = useState(() =>
    peopleCount === null ? "" : formatPeopleCount(peopleCount),
  );

  const parsedInput = Number(inputValue);
  const isBelowMin =
    inputValue !== "" &&
    !Number.isNaN(parsedInput) &&
    parsedInput < MIN_PEOPLE_COUNT;
  const isAboveMax =
    !Number.isNaN(parsedInput) && parsedInput > MAX_DISPLAY_PEOPLE_COUNT;
  const tooltipOpen = isBelowMin || isAboveMax;
  const tooltipMessage = isBelowMin
    ? `최소 ${MIN_PEOPLE_COUNT}명부터 조회할 수 있습니다.`
    : isAboveMax
      ? "50명 이상은 50+로 표기됩니다."
      : "";

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = event.target.value.replace(/[^0-9]/g, "");
    setInputValue(digitsOnly);

    if (digitsOnly === "") return;
    setPeopleCount(Number(digitsOnly));
  };

  const handleBlur = () => {
    if (inputValue === "") return;

    const parsed = Number(inputValue);

    if (Number.isNaN(parsed) || parsed < MIN_PEOPLE_COUNT) {
      setPeopleCount(MIN_PEOPLE_COUNT);
      setInputValue(formatPeopleCount(MIN_PEOPLE_COUNT));
      return;
    }

    setInputValue(formatPeopleCount(parsed));
  };

  return (
    <div className="flex w-[418px] flex-col gap-4 px-3 py-5">
      <div className="flex items-center justify-between">
        <Label
          htmlFor="workshop-people-count"
          className="text-body-medium-bold"
        >
          인원
        </Label>

        {/* onOpenChange를 연결하지 않음: base-ui는 트리거(Input) blur 시
            내부적으로 닫힘을 요청하는데, 이를 반영하면 조건이 참인 상태로 연 직후
            같은 이벤트 틱에서 즉시 닫혀버림. open은 inputValue로부터 파생된
            값(2명 미만/51명 이상)으로만 제어한다. */}
        <Tooltip open={tooltipOpen}>
          <TooltipTrigger
            render={
              <div className="flex items-center gap-2 px-2.5">
                <Input
                  id="workshop-people-count"
                  inputMode="numeric"
                  value={inputValue}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="boreder-none text-body-medium-bold focus-visible:none h-10 w-18 px-3 py-2 text-right ring ring-zinc-200"
                />
                <span className="text-body-medium-bold">명</span>
              </div>
            }
          />
          <TooltipContent
            side="bottom"
            align="start"
            sideOffset={9}
            className="data-[align=end]:-translate-x-8 data-[align=start]:translate-x-2"
          >
            {tooltipMessage}
          </TooltipContent>
        </Tooltip>
      </div>

      <Separator orientation="horizontal" className="m-0" />

      <div className="flex flex-col gap-1">
        <p className="text-body-medium-bold">구성원 나이대</p>
        <p className="text-body-small mb-2 text-muted-foreground">
          복수 선택이 가능합니다.
        </p>

        <ToggleGroup
          multiple
          variant="outline"
          value={ageGroups}
          onValueChange={setAgeGroups}
          className="w-full justify-between self-center"
          spacing={1}
        >
          {AGE_GROUP_OPTIONS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="text-body-medium h-10 rounded-full px-6 py-2 ring-1 ring-zinc-200 hover:bg-transparent aria-pressed:bg-transparent aria-pressed:ring-2 aria-pressed:ring-zinc-800 data-[state=on]:bg-transparent"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-body-medium-bold">성비</p>

        {/* value로 undefined를 넘기면 base-ui가 첫 렌더에 "비제어"로 판정하고(useControlled는
            controlled !== undefined 여부를 ref에 고정한다) 선택 후 제어로 바뀌어 경고가 난다.
            미선택은 undefined가 아니라 null로 표현해 계속 제어 상태를 유지한다. */}
        <RadioGroup
          value={genderRatio}
          onValueChange={(value) => setGenderRatio(value as GenderRatio)}
          className="flex flex-row gap-4"
        >
          {GENDER_RATIO_OPTIONS.map((option) => (
            <div key={option.value} className="flex items-center gap-2">
              <RadioGroupItem
                value={option.value}
                id={`gender-${option.value}`}
              />
              <Label htmlFor={`gender-${option.value}`}>{option.label}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
}
