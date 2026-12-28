"use client";

import { InputDatepicker, InputTimepicker } from "@/shared/ui";
import { useState } from "react";

export default function Home() {
  const [time, setTime] = useState<Date | undefined>(undefined);
  return <InputDatepicker value={time} onChange={setTime} />;
}
