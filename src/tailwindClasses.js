// Complete Tailwind utility strings shared by reusable controls.
export const uiClasses = {
  formTabs: `flex bg-[#f0f5fc] bg-none p-[5px] rounded-[8px] mt-[19px] [&_button]:[flex:1]
[&_button]:rounded-[6px] [&_button]:p-[11px] [&_button]:font-[650] [&_button]:text-[12px]
[&_button]:text-[#71819a] [&_button.active]:bg-white [&_button.active]:bg-none
[&_button.active]:text-brand [&_button.active]:shadow-[0_2px_5px_#15385b10]`,
  formStack: `flex flex-col gap-[17px] mt-[22px] max-[721px]:gap-[15px] [&_label]:flex [&_label]:flex-col
[&_label]:gap-[7px] [&_label]:text-[0.875rem] [&_label]:font-[650]
[&_input:not([type='checkbox']):not([type='range'])]:border
[&_input:not([type='checkbox']):not([type='range'])]:border-solid
[&_input:not([type='checkbox']):not([type='range'])]:border-[#d8e2ef]
[&_input:not([type='checkbox']):not([type='range'])]:rounded-[7px]
[&_input:not([type='checkbox']):not([type='range'])]:py-[11px]
[&_input:not([type='checkbox']):not([type='range'])]:px-3
[&_input:not([type='checkbox']):not([type='range'])]:bg-[#fcfdff]
[&_input:not([type='checkbox']):not([type='range'])]:bg-none
[&_input:not([type='checkbox']):not([type='range'])]:min-w-0
[&_input:not([type='checkbox']):not([type='range'])]:text-[#1b3558]
[&_input:not([type='checkbox']):not([type='range'])]:text-[0.875rem]
[&_input:not([type='checkbox']):not([type='range'])]:w-full
max-[721px]:[&_input:not([type='checkbox']):not([type='range'])]:text-[16px] [&_select]:border
[&_select]:border-solid [&_select]:border-[#d8e2ef] [&_select]:rounded-[7px] [&_select]:py-[11px]
[&_select]:px-3 [&_select]:bg-[#fcfdff] [&_select]:bg-none [&_select]:min-w-0
[&_select]:text-[#1b3558] [&_select]:text-[0.875rem] [&_select]:w-full
max-[721px]:[&_select]:text-[16px] [&_textarea]:border [&_textarea]:border-solid
[&_textarea]:border-[#d8e2ef] [&_textarea]:rounded-[7px] [&_textarea]:py-[11px] [&_textarea]:px-3
[&_textarea]:bg-[#fcfdff] [&_textarea]:bg-none [&_textarea]:min-w-0 [&_textarea]:text-[#1b3558]
[&_textarea]:text-[0.875rem] [&_textarea]:w-full [&_textarea]:resize-y
max-[721px]:[&_textarea]:text-[16px] [&_small]:text-[0.75rem] [&_small]:text-[#7b899d]
[&_small]:font-normal [&_.checkbox-label]:flex-row [&_.checkbox-label]:items-start
[&_.checkbox-label]:gap-2.5 [&_.checkbox-label]:text-[0.75rem] [&_.checkbox-label]:font-normal
[&_.checkbox-label]:text-[#66768d] [&_.checkbox-label]:leading-[1.6] [&_.facility-choice]:flex
[&_.facility-choice]:flex-row [&_.facility-choice]:items-center [&_.facility-choice]:gap-[7px]
[&_.facility-choice]:border [&_.facility-choice]:border-solid [&_.facility-choice]:border-[#e5ecf4]
[&_.facility-choice]:rounded-[7px] [&_.facility-choice]:min-h-[56px] [&_.facility-choice]:py-[9px]
[&_.facility-choice]:px-2 [&_.facility-choice]:bg-white [&_.facility-choice]:bg-none
[&_.facility-choice]:text-[11px] [&_.facility-choice]:font-medium [&_.facility-choice]:leading-[1.5]
[&_.facility-choice]:cursor-pointer max-[721px]:[&_.facility-choice]:gap-1.5
max-[721px]:[&_.facility-choice]:px-[7px] [&_.advantage-editor-row_select]:py-2.5
[&_.advantage-editor-row_select]:px-2 [&_.advantage-editor-row_select]:text-[12px]
max-[721px]:[&_.advantage-editor-row_select]:text-[16px] [&_.advantage-editor-row_input]:py-2.5
[&_.advantage-editor-row_input]:px-2 [&_.advantage-editor-row_input]:text-[12px]
max-[721px]:[&_.advantage-editor-row_input]:text-[16px]`,

  emptyState: `w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)]
min-[721px]:max-[1201px]:w-[calc(100%_-_64px)] py-[75px] px-[25px] text-center flex items-center
flex-col gap-5 bg-[#f8fbff] bg-none rounded-[12px] max-[721px]:py-[55px] max-[721px]:px-4.5
[&_>_svg]:text-[#8fb6e5] [&_h1]:text-[29px] max-[721px]:[&_h1]:text-[25px] [&_h2]:text-[29px]
max-[721px]:[&_h2]:text-[25px] [&_p]:text-[14px] [&_p]:text-[#7a8aa0] max-[721px]:[&_p]:text-[12px]`,
  primaryButton: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] inline-flex items-center justify-center gap-2.5 bg-transparent
bg-[linear-gradient(150deg,_#1c3b50,_#10283a_70%,_#091724)] border border-solid border-gold-line/50
rounded-[9px] text-gold-light text-[14px] font-bold min-h-12 py-[13px] px-[23px]
shadow-[0_5px_13px_#10283a18] [transition:transform_0.2s,_box-shadow_0.2s]
hover:[transform:translateY(-2px)] hover:shadow-[0_6px_18px_#a6804230]`,
  buttonReset: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer text-inherit
border-0 bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]`,
  inputReset: `[-webkit-tap-highlight-color:transparent] [&[type='range']]:accent-brand [&[type='range']]:w-full
[&[type='range']]:my-3 focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]`,
  outlineButtonSmall: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] inline-flex items-center justify-center gap-2.5 border
border-solid rounded-[9px] font-bold [transition:transform_0.2s,_box-shadow_0.2s]
hover:[transform:translateY(-2px)] hover:shadow-[0_6px_18px_#a6804230] bg-white bg-none text-brand
border-[#c7dbf6] shadow-none py-[11px] px-4.5 min-h-[42px] text-[13px]`,
  textButton: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0
bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] inline-flex items-center
gap-[9px] text-[14px] font-bold text-gold hover:text-navy hover:underline`,
  sectionHeading: `[&_h2]:text-navy [&_h2_span]:text-gold flex items-center justify-between gap-[22px] mb-[26px] max-[721px]:items-start max-[721px]:gap-[15px]
max-[721px]:mb-[22px] max-[721px]:min-w-0 [&_p]:text-muted [&_p]:text-[0.875rem] [&_p]:mt-2
max-[721px]:[&_p]:text-[0.8125rem] max-[721px]:[&_p]:mt-[7px] max-[721px]:[&_p]:leading-[1.7]
[&_.eyebrow]:mb-[9px] max-[721px]:[&_>_.text-link]:text-[0.75rem]
max-[721px]:[&_>_.text-link]:max-w-[95px] max-[721px]:[&_>_.text-link]:gap-1
max-[721px]:[&_>_.text-link]:leading-[1.6] max-[721px]:[&_>_.text-link]:pt-[17px]
max-[721px]:[&_>_.text-link_svg]:hidden max-[721px]:[&_>_div]:min-w-0
max-[721px]:[&_h2]:[overflow-wrap:break-word]`,
  iconButton: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer text-inherit
border-0 bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] flex items-center
justify-center p-2 rounded-[8px] hover:bg-[#edf4ff] hover:bg-none`,
  linkBase: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]`,
  buttonInteraction: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer bg-none
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px]`,
  inlineLink: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] no-underline
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] inline-flex items-center
gap-[9px] text-[14px] font-bold text-gold hover:text-navy hover:underline`,
  propertyGrid: `grid [grid-template-columns:repeat(4,_minmax(0,_1fr))] gap-[21px]
max-[961px]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] max-[721px]:gap-3.5
min-[721px]:max-[961px]:gap-[22px] min-[961px]:max-[1201px]:gap-[15px]`,
  emptyStateCompact: `py-[75px] px-[25px] text-center flex items-center flex-col gap-5 bg-[#f8fbff] bg-none rounded-[12px]
max-[721px]:py-[55px] max-[721px]:px-4.5 [&_>_svg]:text-[#8fb6e5] [&_h1]:text-[29px]
max-[721px]:[&_h1]:text-[25px] [&_h2]:text-[29px] max-[721px]:[&_h2]:text-[25px] [&_p]:text-[14px]
[&_p]:text-[#7a8aa0] max-[721px]:[&_p]:text-[12px]`,
};
