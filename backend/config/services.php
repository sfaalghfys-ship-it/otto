<?php

return [
    'otto'=>['public_signup'=>(bool)env('OTTO_PUBLIC_SIGNUP_ENABLED',false)],
    'openai'=>['key'=>env('OPENAI_API_KEY'),'model'=>env('OPENAI_MODEL','gpt-4o-mini'),'timeout'=>(int)env('OPENAI_TIMEOUT',60),'input_cost_per_million'=>env('OPENAI_INPUT_COST_PER_MILLION'),'output_cost_per_million'=>env('OPENAI_OUTPUT_COST_PER_MILLION')],
];
