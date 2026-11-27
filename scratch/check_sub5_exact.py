import json
d = json.load(open('video.json', encoding='utf-8'))
nodes = {n['id']: n for n in d['nodes']}
id2name = {n['id']: n.get('data',{}).get('name') or n['id'][:8] for n in d['nodes']}

# Let's inspect nodes in Diagram 5
sub5_nodes = [
    # Gates
    'xZSr8_HEB2x75a5kiIsgO', # DECIDE_REQ_B
    '0mbJIV1nIf3pZEw6uMfQf', # DECIDE_REL_B
    # Middle states
    '16HX-7xhKUVlSQiKPOLlV', # IDLE_A_Source
    'Nc-yxGWBx4OPrf2DR2G7x', # pool for IDLE_A
    'yorLZS5gcjTb98KA2dT1T', # BLOCKED_A_Source
    'dViWn_zTjblCj3fc_jxms', # pool for BLOCKED_A
    'guDX2QV7veXxd4E4LkO3J', # KEEP_A_Source
    'R2PRln1UHR9QBT9QnGtzA', # pool for KEEP_A
    'kGBQc7lGmptIpzku2_Vyl', # RELEASE_A_Source
    'U_Y-HB3bh23L95iVK2c9e', # pool for RELEASE_A
    'pytsgwItVwy46D4tf3dzq', # SIG_RELEASE_A
    '0JJJR7kzc5mLYeIk3yAZA', # consumer for SIG_RELEASE_A
    'xm6NmS7ka93eNETtR7fgt', # ACQUIRE_A_Source
    'fo0pSi1HHuMUM-49-bF0n', # pool for ACQUIRE_A
    'XcM344wrklRdxJ9T2RuDf', # SIG_ACQUIRE_A
    'v4O95fP7kGvze7YnSH6xi', # consumer for SIG_ACQUIRE_A
    # Left triggers & pool
    'IQbzg5-5CgzG53C4VljtW', # IDLE_B_Trigger
    'BuTzvvuhoHx2Cv19-YCQU', # CHECK_B
    'Ojbn6umDCeiwv3ukeRrDx', # BLOCKED_B_Trigger
    'bcYfO6e3OHeoRFYlMrQIa', # ACQUIRE_B_Source (trigger)
    'TByZSBBVkIC7wHXnlgaMS', # consumer for CHECK_B
    # Right triggers
    '_Oulb7j80QdgeCGH0Kekl', # KEEP_B_Trigger
    'dXiEzwq9sUnajWvn_FKCR', # RELEASE_B_Trigger
]

print(f"Total nodes identified for Subgraph 5: {len(sub5_nodes)}")
for nid in sub5_nodes:
    n = nodes[nid]
    print(f"  {id2name[nid]:20} ({n['type']:12}) at x={n['position']['x']:7.1f}, y={n['position']['y']:7.1f}")
