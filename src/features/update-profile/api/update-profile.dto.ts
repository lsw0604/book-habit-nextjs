/**
 * `PATCH /api/user/{id}` 바디(`UpdateUserDto`) 가운데 프로필 폼이 고치는 칸.
 *
 * `null`을 받지 않아 한 번 입력한 생년월일과 성별은 지울 수 없다. 이메일과 비밀번호는 이 폼에서
 * 다루지 않는다.
 */
export interface RequestUpdateProfileDTO {
  name?: string;
  /** yyyy-MM-dd */
  birthday?: string;
  gender?: "MALE" | "FEMALE";
}
