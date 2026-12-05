# PassportKit 여권사진 — 개인정보처리방침 (광고 포함 버전 검토 초안)

**공개 전 확인 필요:** 시행일 및 실제 출시 빌드 검증. 운영자명과 문의 이메일은 확정되었습니다. 이 초안은 무광고 버전과 구별되며 아직 공개된 정책이 아닙니다.

## 사진과 기기 권한
PassportKit은 사용자가 촬영하거나 선택한 사진을 기기 내에서 편집하고, 얼굴 위치 및 구도 안내와 인쇄용 JPG/PDF 생성에 이용합니다. 얼굴 위치 분석은 신원 확인을 위한 것이 아닙니다. 앱은 사진이나 얼굴 분석 결과를 광고 요청에 첨부하지 않도록 설계되어 있습니다. 카메라 권한은 촬영 시, Android 8–9 저장소 쓰기 권한은 JPG 저장 시 요청합니다. 임시 촬영 파일은 처리 후 제거하며, 저장한 결과는 사용자가 삭제할 때까지 선택한 저장 위치에 남습니다. 외부 카메라, 문서 제공자 또는 공유 대상은 해당 서비스의 정책을 따릅니다.

## 광고와 개인정보 선택
광고 포함 버전은 Google AdMob 및 User Messaging Platform을 사용합니다. 광고 제공, 측정, 안정성 및 부정 사용 방지를 위해 IP 주소, IP 기반 대략적 위치, 앱 및 광고 상호작용, 진단 정보 및 기기/계정 관련 식별자가 Google에 전송될 수 있습니다. 사진을 불러오기 전 화면에서 배너를 표시하도록 설계되어 있으며, 광고 동의 요청이 실패하더라도 사진 기능을 사용할 수 있어야 합니다. 해당하는 경우 앱 메뉴에서 개인정보 옵션을 변경할 수 있습니다. 최종 배포 APK의 AD_ID 권한 제거와 SDK 데이터 처리 범위를 확인한 후 이 정책을 확정합니다.

Google 개인정보처리방침: https://policies.google.com/privacy
Google 파트너 서비스 데이터 사용: https://policies.google.com/technologies/partner-sites

## 보관 및 삭제
사진은 사용자가 갤러리 또는 문서 저장 위치에서 삭제할 수 있습니다. 앱에 대한 별도 사용자 계정은 현재 제공하지 않습니다. Google의 광고 관련 데이터 보관 및 삭제는 Google의 정책과 제공되는 개인정보 제어를 따릅니다. 개인정보 관련 요청은 아래 운영자 이메일로 접수할 수 있습니다.

## 운영자 및 문의
- 운영자: AI App Factory
- 문의 이메일: sdchoi1981@gmail.com
- 시행일: [공개 전 확정]

# English draft — PassportKit Privacy Policy

Not for publication until the effective date and final release behavior are confirmed. The operator and privacy contact have been supplied.

PassportKit processes selected or captured photographs on-device for framing, face-position guidance and JPEG/PDF exports. Face analysis is not used for identity recognition. The app is designed not to include photos or face-analysis results in ad requests. Camera permission supports capture; Android 8–9 storage permission supports saving JPEGs. Temporary capture files are removed after processing. Saved outputs remain at the selected location until deleted. External camera apps, document providers and share targets have their own policies.

The ad-supported variant uses Google AdMob and User Messaging Platform. Google may receive IP addresses, approximate location inferred from IP, app/ad interactions, diagnostics and device/account identifiers for advertising, measurement, reliability and fraud prevention. The banner is designed for the initial photo-selection screen before a photo is loaded. Photo features must remain usable when advertising or consent requests fail. Where required, privacy choices can be changed in the app menu. Verify the final manifest and SDK disclosures before publication.

Google privacy policy: https://policies.google.com/privacy
Partner data use: https://policies.google.com/technologies/partner-sites

Users can delete saved photographs at their storage location. The app does not currently offer a user account. Google's advertising-data retention and deletion follow its policies and privacy controls. Privacy requests may be sent to the developer contact below.

Operator: AI App Factory
Privacy contact: sdchoi1981@gmail.com
Effective date: [confirm before publication]
