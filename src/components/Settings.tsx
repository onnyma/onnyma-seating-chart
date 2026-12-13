export function Settings() {
  return (
    <>
      <aside id="controlPanel" aria-label="배치 설정">
        <div className="bar">
          <h2>배치 설정</h2>
          <button title="데이터 초기화" id="reset">
            초기화
          </button>
          <button id="close" className="mobile">
            닫기
          </button>
        </div>
        <div className="scroll">
          <section>
            <h3>
              <em>01</em>
              교실 구성
            </h3>
            <div className="trio">
              <label>
                행 수
                <input type="number" min="1" id="rowCount" defaultValue="4" />
              </label>
              <label>
                열 수
                <input type="number" min="1" id="colCount" defaultValue="10" />
              </label>
            </div>
            <label>
              통로 위치
              <input id="aisle" defaultValue="4, 8" placeholder="예) 4, 8" />
            </label>
            <small>
              학생 시점에서 통로를 둘 열 번호를 입력하세요. 해당 열 뒤에 통로가 생깁니다.
            </small>
          </section>
          <section>
            <h3>
              <em>02</em>
              참여 명단
            </h3>
            <label>
              학생 수
              <input type="number" min="1" id="studentCount" defaultValue="33" />
            </label>
            <label className="toggle" htmlFor="showNames">
              <span>이름 명단</span>
              <input type="checkbox" id="showNames" aria-controls="names" />
            </label>
            <textarea
              aria-label="이름 명단"
              id="names"
              rows={6}
              placeholder="1 이름&#10;2 이름"
            ></textarea>
            <div id="rosterSize" role="status"></div>
            <small>한 줄에 한 명씩 입력하세요. 명단이 비어 있으면 학생 번호만 표시됩니다.</small>
            <label>
              배정 제외 번호
              <input id="excludeStudents" placeholder="예) 3, 14" />
            </label>
          </section>
          <section>
            <h3>
              <em>03</em>
              배치 방식
            </h3>
            <div className="modes" id="orderModes" role="group" aria-label="자리 배치 방식">
              <button id="randomOrder" aria-pressed="true">
                랜덤
              </button>
              <button id="numberOrder" aria-pressed="false">
                번호순
              </button>
              <button id="nameOrder" aria-pressed="false">
                이름순
              </button>
            </div>
            <div id="sortBar" hidden>
              <span id="directionTitle">정렬 방향</span>
              <div className="modes" role="group" aria-labelledby="directionTitle">
                <button id="asc" aria-pressed="true">
                  오름차순
                </button>
                <button id="desc" aria-pressed="false">
                  내림차순
                </button>
              </div>
            </div>
            <small id="orderHelp" role="status" hidden></small>
            <label id="pairOption" className="toggle" htmlFor="pairing">
              팀별 배치
              <input type="checkbox" id="pairing" />
            </label>
            <div id="teamFields" hidden>
              <label>
                팀 구성
                <textarea
                  id="teams"
                  rows={4}
                  placeholder="A팀: 1, 5&#10;B팀: 2, 8, 12, 23, 30"
                ></textarea>
              </label>
              <div id="teamStatus" role="status"></div>
              <small>팀별로 한 줄씩 입력하세요. 팀에 포함되지 않은 학생은 개별 배정됩니다.</small>
              <label>
                팀 좌석 형태
                <select id="shape" aria-describedby="shapeHelp">
                  <option value="auto">자동</option>
                  <option value="line">일렬 (가로·세로)</option>
                  <option value="square">2×2 (최대 4명)</option>
                </select>
              </label>
              <small id="shapeHelp">
                같은 팀은 통로를 사이에 두지 않고 서로 붙어 앉도록 배치됩니다.
              </small>
            </div>
            <label id="ruleOption">
              연속 번호 분리
              <select id="rule" aria-describedby="ruleHelp">
                <option value="off">사용 안 함</option>
                <option value="side">좌우</option>
                <option value="cross">상하좌우</option>
                <option value="all">상하좌우 및 대각선</option>
              </select>
            </label>
            <small id="ruleHelp">
              연속된 번호의 학생들이 선택한 방향으로 이웃하지 않도록 배치합니다.
            </small>
          </section>
        </div>
        <div className="actions">
          <p id="capacity" role="status"></p>
          <button id="btnGenerate">랜덤 자리 배치</button>
          <span className="sheetCredit">© 2026 Heeseon Jeong</span>
        </div>
      </aside>
    </>
  );
}
